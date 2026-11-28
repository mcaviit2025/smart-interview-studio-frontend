const STATUS_MESSAGES = {
  401: 'Your sign-in details could not be verified. Please check them and try again.',
  403: 'You do not have permission to do that.',
  404: 'We could not find what you were looking for. It may have been removed.',
  409: 'This action conflicts with a task already in progress. Please try again shortly.',
  413: 'The file is too large. Please choose a smaller file and try again.',
  429: 'You have reached the current request limit. Please wait a little and try again.',
};

const isTechnicalMessage = (message) =>
  /exception|stack trace|internal server error|failed with status|timed out|connection refused|sql|database|traceback/i.test(
    message
  );

export const getUserFriendlyMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  const status = error?.response?.status;
  const responseData = error?.response?.data;
  const serverMessage =
    typeof responseData === 'string'
      ? responseData
      : responseData?.message || responseData?.error;

  if (status >= 500) {
    return 'Our service is having trouble right now. Please try again in a few minutes.';
  }

  if (!error?.response && (error?.request || error?.code === 'ERR_NETWORK')) {
    return 'We could not connect to the service. Check your internet connection and try again.';
  }

  if (serverMessage && !isTechnicalMessage(serverMessage)) {
    return serverMessage;
  }

  return STATUS_MESSAGES[status] || fallback;
};
