const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const toMonths = ([y, m]) => y * 12 + (m - 1);
export const formatMonth = ([y, m]) => `${MONTHS[m - 1]} ${y}`;
export const formatRange = (role) =>
  `${formatMonth(role.start)} to ${role.end ? formatMonth(role.end) : 'now'}`;
