
import { Collection, CollectionType, Record, SystemLog } from './types';

export const MOCK_COLLECTIONS: Collection[] = [
  {
    id: 'col_users',
    name: 'users',
    type: CollectionType.AUTH,
    created: '2023-01-01T10:00:00Z',
    updated: '2023-06-15T14:30:00Z',
    schema: [
      { name: 'username', type: 'text', required: true },
      { name: 'email', type: 'email', required: true },
      { name: 'avatar', type: 'file', required: false },
      { name: 'verified', type: 'bool', required: false }
    ]
  },
  {
    id: 'col_posts',
    name: 'posts',
    type: CollectionType.BASE,
    created: '2023-02-10T09:15:00Z',
    updated: '2023-02-10T09:15:00Z',
    schema: [
      { name: 'title', type: 'text', required: true },
      { name: 'slug', type: 'text', required: true },
      { name: 'content', type: 'json', required: false }, // Rich text as JSON
      { name: 'published', type: 'bool', required: false },
      { name: 'author', type: 'relation', required: true, relationTo: 'col_users' }
    ]
  },
  {
    id: 'col_comments',
    name: 'comments',
    type: CollectionType.BASE,
    created: '2023-03-05T11:20:00Z',
    updated: '2023-03-05T11:20:00Z',
    schema: [
      { name: 'text', type: 'text', required: true },
      { name: 'post_id', type: 'relation', required: true, relationTo: 'col_posts' },
      { name: 'user_id', type: 'relation', required: true, relationTo: 'col_users' }
    ]
  }
];

export const MOCK_RECORDS: Record[] = [
  {
    id: 'rec_u1',
    collectionId: 'col_users',
    collectionName: 'users',
    created: '2023-01-02T08:00:00Z',
    updated: '2023-01-02T08:00:00Z',
    username: 'admin_dave',
    email: 'dave@tinybase.io',
    verified: true,
    avatar: 'users/dave.jpg'
  },
  {
    id: 'rec_u2',
    collectionId: 'col_users',
    collectionName: 'users',
    created: '2023-01-05T12:00:00Z',
    updated: '2023-01-05T12:00:00Z',
    username: 'sarah_connor',
    email: 'sarah@resistance.net',
    verified: false,
    avatar: ''
  },
  {
    id: 'rec_p1',
    collectionId: 'col_posts',
    collectionName: 'posts',
    created: '2023-02-12T10:00:00Z',
    updated: '2023-02-12T10:00:00Z',
    title: 'Welcome to Tinybase',
    slug: 'welcome-tinybase',
    published: true,
    author: 'rec_u1',
    content: { type: 'doc', content: [{ type: 'paragraph', text: 'Hello world' }] }
  },
  {
    id: 'rec_p2',
    collectionId: 'col_posts',
    collectionName: 'posts',
    created: '2023-02-15T14:00:00Z',
    updated: '2023-02-15T14:00:00Z',
    title: 'Advanced Querying 101',
    slug: 'advanced-querying',
    published: true,
    author: 'rec_u1',
    content: { type: 'doc', content: [] }
  }
];

export const MOCK_LOGS: SystemLog[] = [
  { id: 'log_1', level: 'info', message: 'Server started on port 8090', timestamp: new Date(Date.now() - 1000000).toISOString(), source: 'system' },
  { id: 'log_2', level: 'success', message: 'Database migration v2 applied', timestamp: new Date(Date.now() - 800000).toISOString(), source: 'db' },
  { id: 'log_3', level: 'warning', message: 'High memory usage detected', timestamp: new Date(Date.now() - 500000).toISOString(), source: 'monitor' },
  { id: 'log_4', level: 'error', message: 'Failed login attempt: unknown user', timestamp: new Date(Date.now() - 100000).toISOString(), source: 'auth' },
];

export const CHART_DATA = [
  { name: 'Mon', requests: 4000, errors: 240 },
  { name: 'Tue', requests: 3000, errors: 139 },
  { name: 'Wed', requests: 2000, errors: 980 },
  { name: 'Thu', requests: 2780, errors: 390 },
  { name: 'Fri', requests: 1890, errors: 480 },
  { name: 'Sat', requests: 2390, errors: 380 },
  { name: 'Sun', requests: 3490, errors: 430 },
];
