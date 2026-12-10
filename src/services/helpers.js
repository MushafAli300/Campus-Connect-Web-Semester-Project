import { downloadDataUrl, downloadText } from '../utils';

// Downloads an uploaded resource (or a sample file for the demo items) and counts the download.
export function downloadResource(resource, patch) {
  if (resource.file) downloadDataUrl(resource.file.name, resource.file.data);
  else downloadText(`${resource.title}.txt`, `${resource.title}\nCourse: ${resource.course}\n\n${resource.description}\n\n(Demo file – real uploads will download the original file.)`);
  patch('resources', resource.id, { downloads: (resource.downloads || 0) + 1 });
}

const average = (list, key) => list.length ? list.reduce((total, item) => total + Number(item[key]), 0) / list.length : 0;

export function teacherRating(db, teacherId) {
  const reviews = db.reviews.filter(r => r.teacherId === teacherId);
  const teaching = average(reviews, 'teaching');
  const communication = average(reviews, 'communication');
  const organization = average(reviews, 'organization');
  const difficulty = average(reviews, 'difficulty');
  return { count: reviews.length, teaching, communication, organization, difficulty, overall: reviews.length ? (teaching + communication + organization) / 3 : 0 };
}

// A very simple "possible match" check for Lost & Found: opposite type, same category, shared word in the item name.
export function findMatches(post, all) {
  const words = post.item.toLowerCase().split(/\s+/);
  return all.filter(other => !other.resolved && other.id !== post.id && other.type !== post.type && other.category === post.category &&
    other.item.toLowerCase().split(/\s+/).some(w => words.includes(w)));
}
