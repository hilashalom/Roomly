// Shows a success message passed along from the previous page via navigate(..., { state: { flash } })
import { useLocation } from 'react-router-dom';

export default function Flash() {
  const location = useLocation();
  const message = location.state && location.state.flash;
  if (!message) return null;
  return <div className="alert alert-success" role="status">{message}</div>;
}
