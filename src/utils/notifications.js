import toast from 'react-hot-toast';

const notify = (type, message, options = {}) => {
  const defaultDuration = type === 'error' ? 3200 : 2400;
  const defaultId = `${type}:${typeof message === 'string' ? message : 'notification'}`;

  return toast[type](message, {
    duration: defaultDuration,
    removeDelay: 250,
    ...options,
    id: options.id || defaultId,
  });
};

export const notifications = {
  success: (message, options) => notify('success', message, options),
  error: (message, options) => notify('error', message, options),
  dismiss: (id) => toast.dismiss(id),
};
