import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';

// Shared by the listing, profile and matches pages: open (or create) the
// conversation with a user and go to it.
export default function useStartConversation() {
  const navigate = useNavigate();
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');

  async function start(recipientId) {
    setStarting(true); // disables the button, preventing double clicks
    setError('');
    try {
      const { data } = await api.post('/conversations', { recipientId });
      navigate(`/messages/${data.conversation._id}`);
    } catch (err) {
      setError(getErrorMessage(err));
      setStarting(false);
    }
  }

  return { start, starting, error };
}
