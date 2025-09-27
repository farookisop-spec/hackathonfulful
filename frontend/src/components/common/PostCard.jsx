import React, { useState } from 'react';
import { Heart, MessageCircle, Share, MoreHorizontal } from 'lucide-react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { formatDistanceToNow } from 'date-fns';

const PostCard = ({ post, onLike, onComment, onShare, onClick }) => {
  const [isLiked, setIsLiked] = useState(post.isLiked || false);
  const [likeCount, setLikeCount] = useState(post.likes || 0);

  const handleLike = (e) => {
    e.stopPropagation();
    const newIsLiked = !isLiked;
    setIsLiked(newIsLiked);
    setLikeCount(prev => newIsLiked ? prev + 1 : prev - 1);
    onLike?.(post.id, newIsLiked);
  };

  const handleComment = (e) => {
    e.stopPropagation();
    onComment?.(post.id);
  };

  const handleShare = (e) => {
    e.stopPropagation();
    onShare?.(post.id);
  };

  const getInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'A';
  };

  return (
    <Card 
      className="bg-white dark:bg-gray-900 border border-green-100 dark:border-gray-800 hover:border-green-200 dark:hover:border-green-700 transition-all cursor-pointer group"
      onClick={() => onClick?.(post.id)}
    >
      <div className="p-6">
        {/* Author Info */}
        <div className="flex items-start space-x-3 mb-4">
          <div className="flex-shrink-0">
            {post.author.avatar ? (
              <img
                src={post.author.avatar}
                alt={post.author.displayName}
                className="w-10 h-10 rounded-full object-cover border-2 border-green-200 dark:border-green-700"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white font-semibold text-sm">
                {getInitials(post.author.displayName)}
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2">
              <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                {post.author.displayName}
              </h3>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                @{post.author.username}
              </span>
              {post.author.isAnonymous && (
                <Badge variant="secondary" className="text-xs bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border-green-200 dark:border-green-700">
                  Anonymous
                </Badge>
              )}
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {formatDistanceToNow(new Date(post.timestamp), { addSuffix: true })}
            </p>
          </div>
          <Button variant="ghost" size="sm" className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300">
            <MoreHorizontal size={16} />
          </Button>
        </div>

        {/* Post Content */}
        <div className="mb-4">
          <p className="text-gray-900 dark:text-white leading-relaxed whitespace-pre-wrap">
            {post.content}
          </p>
        </div>

        {/* Media */}
        {post.media && (
          <div className="mb-4 rounded-lg overflow-hidden border border-green-100 dark:border-gray-800">
            {post.media.type === 'image' ? (
              <img
                src={post.media.url}
                alt="Post media"
                className="w-full h-64 object-cover hover:scale-105 transition-transform duration-300"
              />
            ) : post.media.type === 'video' ? (
              <video
                src={post.media.url}
                controls
                className="w-full h-64 object-cover"
              />
            ) : null}
          </div>
        )}

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-2">
            {post.tags.map((tag, index) => (
              <Badge
                key={index}
                variant="secondary"
                className="bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border-green-200 dark:border-green-700 hover:bg-green-100 dark:hover:bg-green-900/30 cursor-pointer"
              >
                #{tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Interaction Buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-green-100 dark:border-gray-800">
          <div className="flex items-center space-x-6">
            <button
              onClick={handleLike}
              className={`flex items-center space-x-2 transition-colors ${
                isLiked 
                  ? 'text-red-500 hover:text-red-600' 
                  : 'text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400'
              }`}
            >
              <Heart 
                size={18} 
                className={isLiked ? 'fill-current' : ''} 
              />
              <span className="text-sm font-medium">{likeCount}</span>
            </button>
            
            <button
              onClick={handleComment}
              className="flex items-center space-x-2 text-gray-500 hover:text-green-500 dark:text-gray-400 dark:hover:text-green-400 transition-colors"
            >
              <MessageCircle size={18} />
              <span className="text-sm font-medium">{post.comments || 0}</span>
            </button>
            
            <button
              onClick={handleShare}
              className="flex items-center space-x-2 text-gray-500 hover:text-blue-500 dark:text-gray-400 dark:hover:text-blue-400 transition-colors"
            >
              <Share size={18} />
              <span className="text-sm font-medium">{post.shares || 0}</span>
            </button>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default PostCard;