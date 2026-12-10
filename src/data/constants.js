export const DEPARTMENTS = ['Computer Science', 'Software Engineering', 'Electrical Engineering', 'Management Sciences', 'Mathematics'];
export const SEMESTERS = ['1', '2', '3', '4', '5', '6', '7', '8'];
export const NOTE_TYPES = ['Notes', 'Slides', 'Books', 'Lab Manual', 'Assignment', 'Important Questions', 'Solved Questions', 'Study Guide', 'Quiz'];
export const PAPER_TYPES = ['Midterm', 'Final', 'Quiz', 'Assignment'];
export const MARKET_CATEGORIES = ['Books', 'Calculators', 'Electronics', 'Bags', 'Stationery', 'Lab Equipment'];
export const CONDITIONS = ['New', 'Like New', 'Used'];
export const LOST_FOUND_CATEGORIES = ['Wallet', 'Phone', 'Bag', 'Keys', 'Earphones', 'Books', 'ID Card', 'Other'];
export const EVENT_CATEGORIES = ['Workshop', 'Seminar', 'Competition', 'Sports', 'Society', 'Career'];
export const OPPORTUNITY_TYPES = ['Scholarship', 'Internship', 'Competition', 'Hackathon', 'Workshop', 'Conference', 'Job'];
export const ANNOUNCEMENT_CATEGORIES = ['University', 'Scholarship', 'Event', 'Notice'];
export const DEMO_STUDENT_PASSWORD = 'student123';

export const typeIcon = {
  Notes: 'fa-file-lines', Slides: 'fa-display', Books: 'fa-book', 'Lab Manual': 'fa-flask', Assignment: 'fa-pen-to-square',
  'Important Questions': 'fa-circle-question', 'Solved Questions': 'fa-square-check', 'Study Guide': 'fa-book-open',
  Quiz: 'fa-list-check', Midterm: 'fa-file-pen', Final: 'fa-file-pen'
};
export const typeColor = (type) => ['color-blue', 'color-green', 'color-purple', 'color-orange', 'color-red'][(type || '').length % 5];

export const categoryStyle = {
  Books: { icon: 'fa-book', color: 'color-blue' }, Calculators: { icon: 'fa-calculator', color: 'color-purple' },
  Electronics: { icon: 'fa-laptop', color: 'color-green' }, Bags: { icon: 'fa-bag-shopping', color: 'color-orange' },
  Stationery: { icon: 'fa-pen', color: 'color-red' }, 'Lab Equipment': { icon: 'fa-flask', color: 'color-blue' }
};
export const tagColor = { University: 'color-blue', Scholarship: 'color-green', Event: 'color-red', Notice: 'color-blue' };
