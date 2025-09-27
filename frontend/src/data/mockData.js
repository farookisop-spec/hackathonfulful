// Mock data for the Palestinian social platform

export const mockPosts = [
  {
    id: '1',
    author: {
      id: 'user1',
      username: 'Ahmad_Gaza',
      displayName: 'Ahmad Al-Khalil',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
      isAnonymous: false
    },
    content: 'Today in Gaza: Families are rebuilding their homes with whatever materials they can find. The resilience of our people continues to inspire hope.',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    tags: ['Gaza', 'Rebuilding', 'Hope'],
    media: {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=600&h=400&fit=crop'
    },
    likes: 24,
    comments: 8,
    shares: 12,
    isLiked: false
  },
  {
    id: '2',
    author: {
      id: 'anon1',
      username: 'Anonymous_User',
      displayName: 'Anonymous User',
      avatar: null,
      isAnonymous: true
    },
    content: 'Medical supplies shortage in West Bank hospitals. Local community organizing donation drives to support healthcare workers.',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    tags: ['WestBank', 'Healthcare', 'Community'],
    media: null,
    likes: 42,
    comments: 15,
    shares: 28,
    isLiked: true
  },
  {
    id: '3',
    author: {
      id: 'user2',
      username: 'Layla_Ramallah',
      displayName: 'Layla Mansour',
      avatar: 'https://images.unsplash.com/photo-1544725176-7c40e5a71c5e?w=150&h=150&fit=crop&crop=face',
      isAnonymous: false
    },
    content: 'Educational programs continue despite challenges. Children in Ramallah attending makeshift classes. Education is resistance. 📚✊',
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    tags: ['Ramallah', 'Education', 'Children'],
    media: {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1497486751825-1233686d5d80?w=600&h=400&fit=crop'
    },
    likes: 67,
    comments: 23,
    shares: 34,
    isLiked: false
  },
  {
    id: '4',
    author: {
      id: 'user3',
      username: 'Omar_Jerusalem',
      displayName: 'Omar Qasemi',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
      isAnonymous: false
    },
    content: 'Olive harvest season in Jerusalem countryside. Despite restrictions, farmers continue their ancestral traditions.',
    timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    tags: ['Jerusalem', 'Agriculture', 'Tradition'],
    media: {
      type: 'image', 
      url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&h=400&fit=crop'
    },
    likes: 89,
    comments: 31,
    shares: 45,
    isLiked: true
  }
];

export const mockComments = {
  '1': [
    {
      id: 'c1',
      postId: '1',
      author: {
        id: 'user4',
        username: 'Sarah_Hebron',
        displayName: 'Sarah Khalil',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
        isAnonymous: false
      },
      content: 'Stay strong, Gaza. We are with you always.',
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
      likes: 12
    },
    {
      id: 'c2', 
      postId: '1',
      author: {
        id: 'anon2',
        username: 'Anonymous_User',
        displayName: 'Anonymous User',
        avatar: null,
        isAnonymous: true
      },
      content: 'Thank you for sharing this. The world needs to see.',
      timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      likes: 8
    }
  ],
  '2': [
    {
      id: 'c3',
      postId: '2', 
      author: {
        id: 'user5',
        username: 'Doctor_Nablus',
        displayName: 'Dr. Fatima Ahmad',
        avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&h=150&fit=crop&crop=face',
        isAnonymous: false
      },
      content: 'As a healthcare worker, I can confirm this is accurate. We need international support.',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      likes: 28
    }
  ]
};

export const mockUser = {
  id: 'currentUser',
  username: 'Current_User',
  displayName: 'Current User',
  email: 'user@example.com',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop&crop=face',
  isAnonymous: false,
  joinedDate: '2024-01-15',
  postsCount: 12,
  followersCount: 145,
  followingCount: 89
};

export const mockTags = [
  { name: 'Gaza', count: 156 },
  { name: 'WestBank', count: 134 },
  { name: 'Jerusalem', count: 98 },
  { name: 'Ramallah', count: 87 },
  { name: 'Hebron', count: 76 },
  { name: 'Healthcare', count: 65 },
  { name: 'Education', count: 54 },
  { name: 'Community', count: 43 },
  { name: 'Rebuilding', count: 32 },
  { name: 'Hope', count: 28 }
];