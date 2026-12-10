import { DEMO_STUDENT_PASSWORD } from './constants';

const daysAgo = (days, hours = 0) => new Date(Date.now() - days * 864e5 - hours * 36e5).toISOString();
const inDays = (days) => new Date(Date.now() + days * 864e5).toISOString().slice(0, 10);

// First-run demo data. Everything lives in the browser (localStorage) until the backend is connected.
export function seedData() {
  const student = (id, name, email, semester = '5') => ({
    id, role: 'student', name, email, password: DEMO_STUDENT_PASSWORD, regNo: '', department: 'Computer Science',
    program: 'BSCS', semester, bio: '', phone: '', avatar: '', bookmarks: [], blocked: [], suspended: false,
    settings: { notifyReplies: true, notifyEvents: true, notifyAnnouncements: true, showEmail: false }, createdAt: daysAgo(60)
  });
  return {
    users: [
      { ...student('u-admin', 'Admin', 'admin@campusconnect.pk'), role: 'admin', password: 'admin123', program: '', semester: '' },
      { ...student('u-mushaf', 'Mushaf Ali', 'mushaf@student.pk'), regNo: 'CIIT/FA24-BSE-000/ATD', bio: 'Software engineering student at COMSATS Abbottabad.' },
      student('u-ali', 'Ali Raza', 'ali@student.pk'),
      student('u-fatima', 'Fatima Noor', 'fatima@student.pk'),
      student('u-hamza', 'Hamza Tariq', 'hamza@student.pk'),
      student('u-ayesha', 'Ayesha Khan', 'ayesha@student.pk')
    ],
    resources: [
      { id: 'r1', kind: 'notes', title: 'Database Systems – Notes', course: 'Database Systems', department: 'Computer Science', semester: '5', type: 'Notes', description: 'Normalization, ER diagrams and SQL basics.', file: null, uploaderId: 'u-ali', uploaderName: 'Ali Raza', downloads: 42, helpfulBy: ['u-fatima'], createdAt: daysAgo(0, 2) },
      { id: 'r2', kind: 'notes', title: 'Software Engineering – Slides', course: 'Software Engineering', department: 'Software Engineering', semester: '5', type: 'Slides', description: 'Lecture slides weeks 1–8.', file: null, uploaderId: 'u-fatima', uploaderName: 'Fatima Noor', downloads: 17, helpfulBy: [], createdAt: daysAgo(0, 3) },
      { id: 'r3', kind: 'notes', title: 'Calculus – Important Questions', course: 'Calculus', department: 'Mathematics', semester: '2', type: 'Important Questions', description: 'Most repeated questions for finals.', file: null, uploaderId: 'u-hamza', uploaderName: 'Hamza Tariq', downloads: 63, helpfulBy: ['u-ali', 'u-ayesha'], createdAt: daysAgo(0, 5) },
      { id: 'r4', kind: 'notes', title: 'Computer Networks – Notes', course: 'Computer Networks', department: 'Computer Science', semester: '5', type: 'Notes', description: 'OSI model, TCP/IP and routing summary.', file: null, uploaderId: 'u-ayesha', uploaderName: 'Ayesha Khan', downloads: 9, helpfulBy: [], createdAt: daysAgo(1) },
      { id: 'r5', kind: 'papers', title: 'Database Systems – Midterm', course: 'Database Systems', department: 'Computer Science', semester: '5', type: 'Midterm', year: '2023', description: 'Fall 2023 midterm paper.', file: null, uploaderId: 'u-ali', uploaderName: 'Ali Raza', downloads: 30, helpfulBy: [], createdAt: daysAgo(10) },
      { id: 'r6', kind: 'papers', title: 'Calculus – Final', course: 'Calculus', department: 'Mathematics', semester: '2', type: 'Final', year: '2023', description: 'Spring 2023 final paper.', file: null, uploaderId: 'u-hamza', uploaderName: 'Hamza Tariq', downloads: 51, helpfulBy: [], createdAt: daysAgo(12) }
    ],
    teachers: [
      { id: 't1', name: 'Dr. Ahmed Khan', department: 'Computer Science', designation: 'Associate Professor', courses: ['Database Systems', 'Software Engineering'], createdAt: daysAgo(90) },
      { id: 't2', name: 'Dr. Sana Malik', department: 'Computer Science', designation: 'Assistant Professor', courses: ['Computer Networks', 'Operating Systems'], createdAt: daysAgo(90) },
      { id: 't3', name: 'Prof. Imran Shah', department: 'Mathematics', designation: 'Professor', courses: ['Calculus', 'Linear Algebra'], createdAt: daysAgo(90) },
      { id: 't4', name: 'Ms. Hira Aslam', department: 'Software Engineering', designation: 'Lecturer', courses: ['Data Structures', 'Web Development'], createdAt: daysAgo(90) }
    ],
    reviews: [
      { id: 'v1', teacherId: 't1', course: 'Database Systems', userId: 'u-ali', userName: 'Ali Raza', teaching: 5, communication: 4, organization: 4, difficulty: 3, comment: 'Explains normalization very clearly. Assignments are fair.', createdAt: daysAgo(8) },
      { id: 'v2', teacherId: 't1', course: 'Software Engineering', userId: 'u-fatima', userName: 'Fatima Noor', teaching: 4, communication: 4, organization: 5, difficulty: 3, comment: 'Well-organised course with clear marking criteria.', createdAt: daysAgo(15) },
      { id: 'v3', teacherId: 't2', course: 'Computer Networks', userId: 'u-hamza', userName: 'Hamza Tariq', teaching: 4, communication: 5, organization: 4, difficulty: 4, comment: 'Very approachable and helpful in labs.', createdAt: daysAgo(20) },
      { id: 'v4', teacherId: 't3', course: 'Calculus', userId: 'u-ayesha', userName: 'Ayesha Khan', teaching: 5, communication: 4, organization: 4, difficulty: 5, comment: 'Challenging but you really learn the concepts.', createdAt: daysAgo(30) }
    ],
    lostFound: [
      { id: 'l1', type: 'Found', item: 'Black Wallet', category: 'Wallet', description: 'Black leather wallet found near the library entrance.', date: inDays(-21), location: 'University Library', contact: '0300-1234567', photo: '', userId: 'u-ali', userName: 'Ali Raza', resolved: false, createdAt: daysAgo(2) },
      { id: 'l2', type: 'Lost', item: 'Black Wallet', category: 'Wallet', description: 'Lost my black wallet somewhere in the main library.', date: inDays(-22), location: 'Main Library', contact: 'fatima@student.pk', photo: '', userId: 'u-fatima', userName: 'Fatima Noor', resolved: false, createdAt: daysAgo(3) },
      { id: 'l3', type: 'Found', item: 'Earphones', category: 'Earphones', description: 'White earphones with a case.', date: inDays(-23), location: 'Library', contact: '0311-7654321', photo: '', userId: 'u-hamza', userName: 'Hamza Tariq', resolved: false, createdAt: daysAgo(4) }
    ],
    questions: [
      { id: 'q1', title: 'How do I solve this normalization problem?', details: 'I get stuck when converting a table from 2NF to 3NF. Any simple method?', course: 'Database Systems', tags: ['normalization', 'dbms'], authorId: 'u-ali', authorName: 'Ali Raza', votedBy: ['u-fatima', 'u-hamza'], createdAt: daysAgo(1),
        answers: [{ id: 'a1', userId: 'u-fatima', userName: 'Fatima Noor', text: 'Remove transitive dependencies: any non-key column that depends on another non-key column goes into its own table.', votedBy: ['u-ali'], helpful: true, createdAt: daysAgo(1) }] },
      { id: 'q2', title: 'Best resources to prepare Data Structures finals?', details: 'Looking for practice problems on trees and graphs.', course: 'Data Structures', tags: ['dsa', 'finals'], authorId: 'u-ayesha', authorName: 'Ayesha Khan', votedBy: [], createdAt: daysAgo(2), answers: [] }
    ],
    groups: [
      { id: 'g1', name: 'Database Systems – BSCS 5th', course: 'Database Systems', purpose: 'Preparation for final examination.', max: 30, members: ['u-ali', 'u-fatima', 'u-hamza'], ownerId: 'u-ali', posts: [{ id: 'gp1', userId: 'u-ali', userName: 'Ali Raza', text: 'Let us meet in the library on Friday at 3 PM.', createdAt: daysAgo(1) }], createdAt: daysAgo(14) },
      { id: 'g2', name: 'Web Development Project Team', course: 'Web Development', purpose: 'Share ideas and review each other\'s semester projects.', max: 10, members: ['u-ayesha'], ownerId: 'u-ayesha', posts: [], createdAt: daysAgo(6) }
    ],
    listings: [
      { id: 'm1', title: 'Database Systems Book', category: 'Books', condition: 'Used', price: 1200, description: 'Good condition, a few highlighted pages.', image: '', sellerId: 'u-ali', sellerName: 'Ali Raza', contact: '0300-1234567', sold: false, createdAt: daysAgo(2) },
      { id: 'm2', title: 'Casio fx-991ES Plus', category: 'Calculators', condition: 'Like New', price: 2500, description: 'Used for one semester only.', image: '', sellerId: 'u-fatima', sellerName: 'Fatima Noor', contact: 'fatima@student.pk', sold: false, createdAt: daysAgo(3) },
      { id: 'm3', title: 'Arduino Uno Kit', category: 'Lab Equipment', condition: 'New', price: 3500, description: 'Sealed kit with sensors and jumper wires.', image: '', sellerId: 'u-hamza', sellerName: 'Hamza Tariq', contact: '0311-7654321', sold: false, createdAt: daysAgo(5) }
    ],
    announcements: [
      { id: 'n1', category: 'University', title: 'Midterm Examination Schedule Released', text: 'Midterm examination schedule for the current semester is now available. Please check the notice board and your portal.', createdAt: daysAgo(1) },
      { id: 'n2', category: 'Scholarship', title: 'HEC Scholarships Open', text: 'Applications are open for HEC Need Based Scholarships. Please submit before the deadline.', createdAt: daysAgo(3) },
      { id: 'n3', category: 'Event', title: 'AI Workshop – Future of Technology', text: 'Join us for an insightful workshop on AI and its applications in real life.', createdAt: daysAgo(4) },
      { id: 'n4', category: 'Notice', title: 'Library Timings Extended', text: 'Library will remain open until 10 PM during exam week.', createdAt: daysAgo(6) }
    ],
    events: [
      { id: 'e1', title: 'AI Workshop', category: 'Workshop', date: inDays(5), time: '10:00 AM – 12:00 PM', place: 'Computer Lab', registered: ['u-ali'], createdAt: daysAgo(10) },
      { id: 'e2', title: 'Career Fair', category: 'Career', date: inDays(8), time: '09:00 AM – 03:00 PM', place: 'Main Auditorium', registered: [], createdAt: daysAgo(10) },
      { id: 'e3', title: 'Tech Society Meetup', category: 'Society', date: inDays(13), time: '04:00 PM – 06:00 PM', place: 'CS Department', registered: [], createdAt: daysAgo(10) }
    ],
    opportunities: [
      { id: 'o1', type: 'Scholarship', title: 'HEC Need Based Scholarship', organization: 'Higher Education Commission', deadline: inDays(20), eligibility: 'Undergraduate students with financial need.', description: 'Covers tuition fee and a monthly stipend.', link: 'https://www.hec.gov.pk', createdAt: daysAgo(5) },
      { id: 'o2', type: 'Internship', title: 'Summer Web Development Internship', organization: 'Arch Technologies', deadline: inDays(30), eligibility: 'BSCS / BSSE students, semester 5 and above.', description: 'Work on real client projects with React and Node.js.', link: 'https://example.com/internship', createdAt: daysAgo(5) },
      { id: 'o3', type: 'Hackathon', title: 'Hack Day Abbottabad', organization: 'MLH & IET Robotics Club', deadline: inDays(12), eligibility: 'Open to all university students.', description: 'A one-day hackathon with prizes and mentors.', link: 'https://mlh.io', createdAt: daysAgo(5) }
    ],
    notifications: [
      { id: 'x1', userId: 'u-mushaf', title: 'New notes added', text: 'Ali Raza uploaded Database Systems – Notes.', link: '/notes', read: false, createdAt: daysAgo(0, 2) },
      { id: 'x2', userId: 'u-mushaf', title: 'Event reminder', text: 'AI Workshop is coming up soon. Register now.', link: '/events', read: false, createdAt: daysAgo(0, 6) },
      { id: 'x3', userId: 'u-mushaf', title: 'Possible lost & found match', text: 'A found item matches a lost wallet report.', link: '/lost-found', read: false, createdAt: daysAgo(1) }
    ],
    reports: []
  };
}
