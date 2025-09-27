import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import PostCard from '../components/common/PostCard';
import PostComposer from '../components/common/PostComposer';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { TrendingUp, Users, MapPin } from 'lucide-react';
import { postsAPI, tagsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const FeedPage = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [posts, setPosts] = useState([]);
  const [tags, setTags] = useState([]);
  const [isComposerExpanded, setIsComposerExpanded] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load posts on component mount
  useEffect(() => {
    fetchData();
  }, []);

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

  // Toggle dark mode
  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  const handleNewPost = async (newPost) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      const response = await postsAPI.create(newPost);
      setPosts([response.data, ...posts]);
      setIsComposerExpanded(false);
    } catch (error) {
      console.error('Error creating post:', error);
      alert('Failed to create post. Please try again.');
    }
  };

  const handlePostClick = (postId) => {
    navigate(`/post/${postId}`);
  };

  const handleLike = async (postId, isLiked) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      const response = await postsAPI.like(postId);
      setPosts(posts.map(post => 
        post.id === postId 
          ? { 
              ...post, 
              isLiked: response.data.isLiked,
              likes: response.data.likes 
            }
          : post
      ));
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const trendingTags = tags.slice(0, 5);

  const regions = [
    { name: 'Gaza Strip', color: 'bg-green-500', posts: tags.find(t => t.name === 'Gaza')?.count || 0 },
    { name: 'West Bank', color: 'bg-green-600', posts: tags.find(t => t.name === 'WestBank')?.count || 0 },
    { name: 'Jerusalem', color: 'bg-green-700', posts: tags.find(t => t.name === 'Jerusalem')?.count || 0 },
    { name: 'Ramallah', color: 'bg-green-400', posts: tags.find(t => t.name === 'Ramallah')?.count || 0 }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <Navbar isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading feed...</p>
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
            {/* Post Composer */}
            <PostComposer 
              onPost={handleNewPost}
              isExpanded={isComposerExpanded}
              onToggleExpanded={() => setIsComposerExpanded(!isComposerExpanded)}
            />

            {/* Feed */}
            <div className="space-y-6">
              {posts.length > 0 ? (
                posts.map(post => (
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
                  <div className="space-y-4">
                    <div className="w-16 h-16 mx-auto bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center">
                      <Users size={32} className="text-white" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                      No posts yet
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                      Be the first to share what's happening in Palestine. Your voice matters.
                    </p>
                    <Button 
                      onClick={() => setIsComposerExpanded(true)}
                      className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white"
                    >
                      Share Your Story
                    </Button>
                  </div>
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
                {trendingTags.map((tag, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <Badge
                      variant="secondary"
                      className="bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border-green-200 dark:border-green-700 hover:bg-green-100 dark:hover:bg-green-900/30 cursor-pointer"
                      onClick={() => navigate(`/tags/${tag.name}`)}
                    >
                      #{tag.name}
                    </Badge>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {tag.posts}
                    </span>
                  </div>
                ))}
              </div>
              <Button 
                variant="outline" 
                className="w-full mt-4 border-green-200 dark:border-gray-600 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20"
                onClick={() => navigate('/tags')}
              >
                View All Tags
              </Button>
            </Card>

            {/* Regional Activity */}
            <Card className="p-6 border border-green-100 dark:border-gray-800 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <div className="flex items-center space-x-2 mb-4">
                <MapPin size={20} className="text-green-600 dark:text-green-400" />
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Regional Activity
                </h3>
              </div>
              <div className="space-y-3">
                {regions.map((region, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${region.color}`}></div>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {region.name}
                      </span>
                    </div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {region.posts}
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Community Stats */}
            <Card className="p-6 border border-green-100 dark:border-gray-800 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                Community Stats
              </h3>
              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                    2,847
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Active Users
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                    15,392
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Posts Shared
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                    48,291
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Voices Heard
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeedPage;