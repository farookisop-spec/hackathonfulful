import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import PostCard from '../components/common/PostCard';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Calendar, MapPin, Users, MessageCircle, Heart } from 'lucide-react';
import { postsAPI, usersAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';

const ProfilePage = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    fetchUserData();
  }, [userId, currentUser]);

  const fetchUserData = async () => {
    try {
      let targetUserId = userId || currentUser?.id;
      
      if (!targetUserId) {
        navigate('/login');
        return;
      }

      // If no userId in params, use current user data
      if (!userId && currentUser) {
        setProfile(currentUser);
      } else {
        // Fetch user profile
        const profileResponse = await usersAPI.getProfile(targetUserId);
        setProfile(profileResponse.data);
      }

      // Fetch user's posts
      const postsResponse = await postsAPI.getAll();
      const userSpecificPosts = postsResponse.data.filter(
        post => post.author.id === targetUserId
      );
      setUserPosts(userSpecificPosts);
    } catch (error) {
      console.error('Error fetching user data:', error);
      if (error.response?.status === 404) {
        navigate('/404');
      }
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

  const handleLike = async (postId, isLiked) => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    
    try {
      await postsAPI.like(postId);
      // Update local state
      setUserPosts(userPosts.map(post => 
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

  const getInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';
  };

  const isOwnProfile = currentUser && profile && currentUser.id === profile.id;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <Navbar isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <Navbar isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
        <div className="max-w-4xl mx-auto px-4 py-6">
          <Card className="p-12 text-center border border-green-100 dark:border-gray-800">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Profile not found
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              The user profile you're looking for doesn't exist.
            </p>
            <Button 
              onClick={() => navigate('/feed')}
              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white"
            >
              Back to Feed
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Navbar isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
      
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Profile Header */}
        <Card className="bg-white dark:bg-gray-900 border border-green-100 dark:border-gray-800">
          <div className="p-8">
            <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6">
              {/* Avatar */}
              <div className="flex-shrink-0">
                {profile.avatar ? (
                  <img
                    src={profile.avatar}
                    alt={profile.displayName}
                    className="w-24 h-24 rounded-full object-cover border-4 border-green-200 dark:border-green-700"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white font-bold text-2xl">
                    {getInitials(profile.displayName)}
                  </div>
                )}
              </div>

              {/* Profile Info */}
              <div className="flex-1">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between">
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                      {profile.displayName}
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 mb-2">
                      @{profile.username}
                    </p>
                    {profile.isAnonymous && (
                      <Badge variant="secondary" className="mb-3 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border-green-200 dark:border-green-700">
                        Anonymous User
                      </Badge>
                    )}
                  </div>
                  
                  {isOwnProfile && (
                    <Button
                      onClick={() => navigate('/settings')}
                      variant="outline"
                      className="border-green-200 dark:border-gray-600 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20"
                    >
                      Edit Profile
                    </Button>
                  )}
                </div>

                {/* Stats */}
                <div className="flex items-center space-x-6 mt-4">
                  <div className="text-center">
                    <div className="text-xl font-bold text-gray-900 dark:text-white">
                      {profile.postsCount || userPosts.length}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Posts</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-gray-900 dark:text-white">
                      {profile.followersCount || 0}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Followers</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-gray-900 dark:text-white">
                      {profile.followingCount || 0}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Following</div>
                  </div>
                </div>

                {/* Join Date */}
                {profile.joinedDate && (
                  <div className="flex items-center space-x-2 mt-4 text-gray-600 dark:text-gray-400">
                    <Calendar size={16} />
                    <span className="text-sm">
                      Joined {formatDistanceToNow(new Date(profile.joinedDate), { addSuffix: true })}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Card>

        {/* Posts Section */}
        <div className="space-y-6">
          <Card className="p-6 border border-green-100 dark:border-gray-800 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              {isOwnProfile ? 'Your Posts' : `Posts by ${profile.displayName}`}
            </h2>
            
            {userPosts.length > 0 ? (
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {userPosts.length} post{userPosts.length !== 1 ? 's' : ''}
              </div>
            ) : (
              <p className="text-gray-600 dark:text-gray-400">
                {isOwnProfile ? "You haven't posted anything yet." : "This user hasn't posted anything yet."}
              </p>
            )}
          </Card>

          {/* User Posts */}
          {userPosts.length > 0 ? (
            userPosts.map(post => (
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
              <Users size={48} className="mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                No posts yet
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                {isOwnProfile 
                  ? "Share your first story about Palestine to get started."
                  : "This user hasn't shared any posts yet."
                }
              </p>
              {isOwnProfile && (
                <Button 
                  onClick={() => navigate('/feed')}
                  className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white"
                >
                  Create Your First Post
                </Button>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;