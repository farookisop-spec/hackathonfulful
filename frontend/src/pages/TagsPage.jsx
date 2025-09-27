import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import PostCard from '../components/common/PostCard';
import { Badge } from '../components/ui/badge';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Search, Hash, TrendingUp } from 'lucide-react';
import { postsAPI, tagsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const TagsPage = () => {
  const { tagName } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [tags, setTags] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    fetchData();
  }, [tagName]);

  useEffect(() => {
    if (tagName) {
      const filtered = posts.filter(post => 
        post.tags && post.tags.some(tag => 
          tag.toLowerCase().includes(tagName.toLowerCase())
        )
      );
      setFilteredPosts(filtered);
    } else if (searchQuery) {
      const filtered = posts.filter(post => 
        post.tags && post.tags.some(tag => 
          tag.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
      setFilteredPosts(filtered);
    } else {
      setFilteredPosts(posts);
    }
  }, [posts, tagName, searchQuery]);

  const fetchData = async () => {
    try {
      const [postsResponse, tagsResponse] = await Promise.all([
        postsAPI.getAll(),
        tagsAPI.getTrending()
      ]);
      setPosts(postsResponse.data);
      setTags(tagsResponse.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  const handlePostClick = (postId) => {
    navigate(`/post/${postId}`);
  };

  const handleTagClick = (tag) => {
    navigate(`/tags/${tag}`);
  };

  const handleLike = async (postId, isLiked) => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    try {
      await postsAPI.like(postId);
      // Update local state
      setPosts(posts.map(post => 
        post.id === postId 
          ? { 
              ...post, 
              isLiked: !post.isLiked,
              likes: isLiked ? post.likes + 1 : post.likes - 1 
            }
          : post
      ));
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <Navbar isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading tags...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Navbar isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
      
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Header */}
            <Card className="p-6 border border-green-100 dark:border-gray-800 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <div className="flex items-center space-x-3 mb-4">
                <Hash size={24} className="text-green-600 dark:text-green-400" />
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {tagName ? `#${tagName}` : 'All Tags'}
                </h1>
              </div>
              
              {/* Search */}
              <div className="relative">
                <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Search tags..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 border-green-200 dark:border-gray-600 focus:border-green-400 dark:focus:border-green-500"
                />
              </div>
            </Card>

            {/* Posts */}
            <div className="space-y-6">
              {filteredPosts.length > 0 ? (
                filteredPosts.map(post => (
                  <PostCard
                    key={post.id}
                    post={post}
                    onClick={handlePostClick}
                    onLike={handleLike}
                    onComment={(postId) => navigate(`/post/${postId}`)}
                    onShare={(postId) => {
                      navigator.clipboard.writeText(`${window.location.origin}/post/${postId}`);
                      alert('Link copied to clipboard!');
                    }}
                  />
                ))
              ) : (
                <Card className="p-12 text-center border border-green-100 dark:border-gray-800">
                  <Hash size={48} className="mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    {tagName ? `No posts found for #${tagName}` : 'No posts found'}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {tagName 
                      ? 'Try searching for a different tag or browse all posts.'
                      : 'Be the first to create a post with tags.'
                    }
                  </p>
                </Card>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Trending Tags */}
            <Card className="p-6 border border-green-100 dark:border-gray-800 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <div className="flex items-center space-x-2 mb-4">
                <TrendingUp size={20} className="text-green-600 dark:text-green-400" />
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Trending Tags
                </h3>
              </div>
              <div className="space-y-3">
                {tags.slice(0, 10).map((tag, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <Badge
                      variant="secondary"
                      className={`cursor-pointer transition-colors ${
                        tagName === tag.name
                          ? 'bg-green-600 text-white'
                          : 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border-green-200 dark:border-green-700 hover:bg-green-100 dark:hover:bg-green-900/30'
                      }`}
                      onClick={() => handleTagClick(tag.name)}
                    >
                      #{tag.name}
                    </Badge>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {tag.count}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TagsPage;