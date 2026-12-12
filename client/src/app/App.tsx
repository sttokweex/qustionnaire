import { FC } from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import RouteProvider from '@/app/routing/RouteProvider';
import { ToastContainer } from 'react-toastify';

const App: FC = () => {
  return (
    <Router>
      <RouteProvider />
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
      />
    </Router>
  );
};

export default App;
