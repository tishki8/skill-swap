import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/axios';

// GET a URL and track loading and error state. It runs again when the URL
// changes.
export default function useFetch(url) {
  const [state, setState] = useState({ url: null, data: null, error: '' });

  useEffect(() => {
    // WHY the flag: if the URL changes before the old request returns, the old
    // response must not overwrite the new one.
    let active = true;
    api.get(url)
      .then((res) => active && setState({ url, data: res.data, error: '' }))
      .catch((err) => active && setState({ url, data: null, error: getErrorMessage(err) }));
    return () => { active = false; };
  }, [url]);

  const loading = state.url !== url;
  const setData = (update) => setState((s) => ({ ...s, data: update(s.data) }));
  return { data: loading ? null : state.data, error: loading ? '' : state.error, loading, setData };
}
