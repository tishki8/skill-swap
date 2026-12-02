const { app, request, useTestDatabase, createUser } = require('./helpers');

useTestDatabase();

async function setup() {
  const alice = await createUser('Alice');
  const bob = await createUser('Bob');
  const eve = await createUser('Eve');
  const res = await request(app).post('/api/conversations')
    .set(alice.auth).send({ recipientId: bob.id }).expect(201);
  return { alice, bob, eve, url: `/api/conversations/${res.body.conversation._id}/messages` };
}

describe('messaging', () => {
  test('participants can exchange messages in order', async () => {
    const { alice, bob, url } = await setup();
    await request(app).post(url).set(alice.auth).send({ text: 'Hi Bob' }).expect(201);
    await request(app).post(url).set(bob.auth).send({ text: 'Hi Alice' }).expect(201);

    const res = await request(app).get(url).set(bob.auth).expect(200);
    expect(res.body.messages.map((m) => m.text)).toEqual(['Hi Bob', 'Hi Alice']);
  });

  test('non-participants cannot read or send messages (403)', async () => {
    const { eve, url } = await setup();
    await request(app).get(url).set(eve.auth).expect(403);
    await request(app).post(url).set(eve.auth).send({ text: 'let me in' }).expect(403);

    const list = await request(app).get('/api/conversations').set(eve.auth).expect(200);
    expect(list.body.conversations).toHaveLength(0);
  });

  test('even an admin cannot read a conversation they are not in', async () => {
    const { url } = await setup();
    const admin = await createUser('Boss', { role: 'admin' });
    await request(app).get(url).set(admin.auth).expect(403);
  });

  test('starting the same conversation again returns the existing one (200)', async () => {
    const { alice, bob } = await setup();
    await request(app).post('/api/conversations')
      .set(bob.auth).send({ recipientId: alice.id }).expect(200);
  });

  test('rejects a chat with yourself, empty text and unknown conversations', async () => {
    const { alice, url } = await setup();
    await request(app).post('/api/conversations')
      .set(alice.auth).send({ recipientId: alice.id }).expect(400);
    await request(app).post(url).set(alice.auth).send({ text: '   ' }).expect(400);
    await request(app).get('/api/conversations/507f1f77bcf86cd799439011/messages')
      .set(alice.auth).expect(404);
  });
});
