const Listing = require('../models/Listing');
const { app, request, useTestDatabase, createUser, createListing, sampleListing } = require('./helpers');

useTestDatabase();

describe('listing ownership', () => {
  test('owner can create, update and delete a listing', async () => {
    const owner = await createUser('Owner');
    const listing = await createListing(owner);

    const updated = await request(app).patch(`/api/listings/${listing._id}`)
      .set(owner.auth).send({ title: 'New title' }).expect(200);
    expect(updated.body.listing.title).toBe('New title');

    await request(app).delete(`/api/listings/${listing._id}`).set(owner.auth).expect(204);
    await request(app).get(`/api/listings/${listing._id}`).set(owner.auth).expect(404);
  });

  test("a user cannot edit or delete another user's listing (403)", async () => {
    const owner = await createUser('Owner');
    const intruder = await createUser('Intruder');
    const listing = await createListing(owner);

    await request(app).patch(`/api/listings/${listing._id}`)
      .set(intruder.auth).send({ title: 'Hijacked' }).expect(403);
    await request(app).delete(`/api/listings/${listing._id}`).set(intruder.auth).expect(403);

    expect((await Listing.findById(listing._id)).title).toBe(sampleListing.title);
  });

  test('ignores an owner field sent by the client', async () => {
    const author = await createUser('Author');
    const other = await createUser('Other');
    const listing = await createListing(author, { owner: other.id });
    expect(listing.owner._id).toBe(author.id);
  });

  test('rejects invalid data and malformed ids with 400', async () => {
    const user = await createUser('User');
    await request(app).post('/api/listings').set(user.auth)
      .send({ ...sampleListing, level: 'wizard' }).expect(400);
    await request(app).get('/api/listings/not-an-id').set(user.auth).expect(400);
  });
});

describe('admin', () => {
  test("admin can remove any user's listing", async () => {
    const owner = await createUser('Owner');
    const admin = await createUser('Boss', { role: 'admin' });
    const listing = await createListing(owner);

    await request(app).delete(`/api/admin/listings/${listing._id}`).set(admin.auth).expect(204);
    expect(await Listing.countDocuments()).toBe(0);
  });

  test('a normal user gets 403 on admin routes', async () => {
    const user = await createUser('User');
    const listing = await createListing(user);
    await request(app).get('/api/admin/users').set(user.auth).expect(403);
    await request(app).delete(`/api/admin/listings/${listing._id}`).set(user.auth).expect(403);
  });

  test('removing a user also removes their data and locks them out', async () => {
    const admin = await createUser('Boss', { role: 'admin' });
    const target = await createUser('Target');
    const friend = await createUser('Friend');
    await createListing(target);
    const convo = await request(app).post('/api/conversations')
      .set(target.auth).send({ recipientId: friend.id }).expect(201);
    await request(app).post(`/api/conversations/${convo.body.conversation._id}/messages`)
      .set(target.auth).send({ text: 'hello' }).expect(201);

    await request(app).delete(`/api/admin/users/${target.id}`).set(admin.auth).expect(204);

    expect(await Listing.countDocuments()).toBe(0);
    const list = await request(app).get('/api/conversations').set(friend.auth).expect(200);
    expect(list.body.conversations).toHaveLength(0);
    await request(app).get('/api/auth/me').set(target.auth).expect(401);
  });

  test('admin cannot delete their own account', async () => {
    const admin = await createUser('Boss', { role: 'admin' });
    await request(app).delete(`/api/admin/users/${admin.id}`).set(admin.auth).expect(400);
  });
});

describe('search', () => {
  test('combines keyword search with category and level filters', async () => {
    const user = await createUser('User');
    await createListing(user);
    await createListing(user, { title: 'Advanced guitar solos', level: 'advanced' });
    await createListing(user, {
      title: 'French lessons', skill: 'French', category: 'languages', description: 'Speaking',
    });

    const search = async (qs) => {
      const res = await request(app).get(`/api/listings?${qs}`).set(user.auth).expect(200);
      return res.body.listings.map((l) => l.title).sort();
    };

    expect(await search('q=guitar')).toEqual(['Acoustic guitar lessons', 'Advanced guitar solos']);
    expect(await search('q=guitar&level=advanced')).toEqual(['Advanced guitar solos']);
    expect(await search('category=languages')).toEqual(['French lessons']);
    expect(await search('q=&category=&level=')).toHaveLength(3);
    await request(app).get('/api/listings?category=nope').set(user.auth).expect(400);
    await request(app).get('/api/listings?q=a&q=b').set(user.auth).expect(400);
  });
});

describe('matching', () => {
  test('puts mutual matches before partial ones and explains them', async () => {
    const me = await createUser('Me', { skillsOffered: ['react'], skillsWanted: ['guitar', 'french'] });
    // Partial, but with two shared skills: must still rank below the mutual one.
    await createUser('Partial', { skillsOffered: ['guitar', 'french'] });
    await createUser('Mutual', { skillsOffered: ['Guitar'], skillsWanted: ['React'] });
    await createUser('Unrelated', { skillsOffered: ['yoga'], skillsWanted: ['cooking'] });

    const res = await request(app).get('/api/users/matches').set(me.auth).expect(200);

    expect(res.body.matches.map((m) => [m.user.name, m.matchType])).toEqual([
      ['Mutual', 'mutual'],
      ['Partial', 'partial'],
    ]);
    expect(res.body.matches[0]).toMatchObject({ theyTeach: ['guitar'], iTeach: ['react'] });
  });
});
