import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import PostCard from '../components/common/PostCard';
import { Input } from '../components/ui/input';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Search, Hash, User } from 'lucide-react';
import { postsAPI, tagsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const SearchPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [allPosts, setAllPosts] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (searchQuery.trim()) {
      performSearch();
    } else {
      setSearchResults([]);
    }
  }, [searchQuery, allPosts]);

  const fetchData = async () => {
    try {
      const [postsResponse, tagsResponse] = await Promise.all([
        postsAPI.getAll(),
        tagsAPI.getTrending()
      ]);
      setAllPosts(postsResponse.data);
      setTags(tagsResponse.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const performSearch = () => {
    setLoading(true);
    
    const query = searchQuery.toLowerCase().trim();
    const results = allPosts.filter(post => {
      // Search in content
      const contentMatch = post.content.toLowerCase().includes(query);
      
      // Search in tags
      const tagMatch = post.tags && post.tags.some(tag => 
        tag.toLowerCase().includes(query)
      );
      
      // Search in author name
      const authorMatch = post.author.displayName.toLowerCase().includes(query) ||
                          post.author.username.toLowerCase().includes(query);
      
      return contentMatch || tagMatch || authorMatch;
    });
    
    setSearchResults(results);
    setLoading(false);
  };

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  const handlePostClick = (postId) => {
    navigate(`/post/${postId}`);
  };

  const handleTagClick = (tag) => {
    setSearchQuery(tag);
  };

  const handleLike = async (postId, isLiked) => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    try {
      await postsAPI.like(postId);
      // Update local state
      setSearchResults(searchResults.map(post => 
        post.id === postId 
          ? { 
              ...post, 
              isLiked: !post.isLiked,
              likes: isLiked ? post.likes + 1 : post.likes - 1 
            }
          : post
      ));
      setAllPosts(allPosts.map(post => 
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Navbar isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
      
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Search Header */}
            <Card className="p-6 border border-green-100 dark:border-gray-800 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <div className="flex items-center space-x-3 mb-4">
                <Search size={24} className="text-green-600 dark:text-green-400" />
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Search Posts
                </h1>
              </div>
              
              <div className="relative">
                <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Search posts, tags, or users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 text-lg py-3 border-green-200 dark:border-gray-600 focus:border-green-400 dark:focus:border-green-500"
                />
              </div>
              
              {searchQuery && (
                <div className="mt-4 text-sm text-gray-600 dark:text-gray-400">
                  {loading ? 'Searching...' : `${searchResults.length} result${searchResults.length !== 1 ? 's' : ''} found`}
                </div>
              )}
            </Card>

            {/* Search Results */}
            <div className="space-y-6">
              {searchQuery.trim() === '' ? (
                <Card className="p-12 text-center border border-green-100 dark:border-gray-800">
                  <Search size={48} className="mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    Search for posts, tags, or users
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Enter a search term to find posts about Palestine and its people.
                  </p>
                </Card>
              ) : loading ? (
                <Card className="p-12 text-center border border-green-100 dark:border-gray-800">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
                  <p className="text-gray-600 dark:text-gray-400">Searching...</p>
                </Card>
              ) : searchResults.length > 0 ? (
                searchResults.map(post => (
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
                  <Search size={48} className="mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    No results found
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Try different keywords or check the trending tags below.
                  </p>
                </Card>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Popular Tags */}
            <Card className="p-6 border border-green-100 dark:border-gray-800 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <div className="flex items-center space-x-2 mb-4">
                <Hash size={20} className="text-green-600 dark:text-green-400" />
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Popular Tags
                </h3>
              </div>
              <div className="space-y-2">
                {tags.slice(0, 8).map((tag, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="mr-2 mb-2 cursor-pointer bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border-green-200 dark:border-green-700 hover:bg-green-100 dark:hover:bg-green-900/30"
                    onClick={() => handleTagClick(tag.name)}
                  >
                    #{tag.name} ({tag.count})
                  </Badge>
                ))}
              </div>
            </Card>

            {/* Search Tips */}
            <Card className="p-6 border border-green-100 dark:border-gray-800 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                Search Tips
              </h3>
              <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
                <div className="flex items-start space-x-2">
                  <Hash size={16} className="mt-0.5 text-green-600 dark:text-green-400" />
                  <span>Use hashtags to find posts by topic (e.g., #Gaza)</span>
                </div>
                <div className="flex items-start space-x-2">
                  <User size={16} className="mt-0.5 text-green-600 dark:text-green-400" />
                  <span>Search for usernames to find specific authors</span>
                </div>
                <div className="flex items-start space-x-2">
                  <Search size={16} className="mt-0.5 text-green-600 dark:text-green-400" />
                  <span>Use keywords to search post content</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchPage;