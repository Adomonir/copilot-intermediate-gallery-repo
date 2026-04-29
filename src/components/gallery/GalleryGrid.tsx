'use client';

import { useState, useMemo, useCallback } from 'react';
import { Heart, Download, Share2, Eye, Tag } from 'lucide-react';
import { motion } from 'framer-motion';
import { Photo, mockPhotos } from '@/lib/mock-photo-data';

interface GalleryGridProps {
  limit?: number;
  className?: string;
  onLoadMore?: () => void;
  isLoading?: boolean;
  selectedTags?: string[];
  searchQuery?: string;
  currentPage?: number;
}

// Utility functions extracted for clarity and testability
const GRADIENT_PATTERNS = [
  'bg-gradient-to-br from-blue-400 to-blue-600',
  'bg-gradient-to-br from-green-400 to-green-600',
  'bg-gradient-to-br from-purple-400 to-purple-600',
  'bg-gradient-to-br from-pink-400 to-pink-600',
  'bg-gradient-to-br from-yellow-400 to-yellow-600',
  'bg-gradient-to-br from-red-400 to-red-600',
] as const;

const getGradientClass = (index: number): string => 
  GRADIENT_PATTERNS[index % GRADIENT_PATTERNS.length];

/**
 * Checks if a photo matches the tag filter
 */
const matchesTags = (photo: Photo, selectedTags: readonly string[]): boolean => {
  if (selectedTags.length === 0) return true;
  return selectedTags.some(tag => 
    photo.tags.includes(tag.toLowerCase())
  );
};

/**
 * Checks if a photo matches the search query
 */
const matchesSearch = (photo: Photo, query: string): boolean => {
  if (!query) return true;
  
  const lowerQuery = query.toLowerCase();
  return (
    photo.title.toLowerCase().includes(lowerQuery) ||
    photo.tags.some(tag => tag.toLowerCase().includes(lowerQuery)) ||
    (photo.photographer?.toLowerCase().includes(lowerQuery) ?? false)
  );
};

/**
 * Filters photos based on tags and search query
 */
const filterPhotos = (
  photos: readonly Photo[],
  selectedTags: readonly string[],
  searchQuery: string
): Photo[] => {
  return photos.filter(photo => 
    matchesTags(photo, selectedTags) && matchesSearch(photo, searchQuery)
  );
};

/**
 * Calculates pagination values
 */
interface PaginationResult {
  displayedPhotos: Photo[];
  hasMore: boolean;
  totalPhotos: number;
  totalPages: number;
}

const calculatePagination = (
  filteredPhotos: Photo[],
  currentPage: number,
  limit: number
): PaginationResult => {
  const totalPhotos = filteredPhotos.length;
  const photosPerPage = limit;
  const totalPages = Math.ceil(totalPhotos / photosPerPage);
  const startIndex = (currentPage - 1) * photosPerPage;
  const endIndex = currentPage * photosPerPage;
  
  return {
    displayedPhotos: filteredPhotos.slice(startIndex, endIndex),
    hasMore: endIndex < totalPhotos,
    totalPhotos,
    totalPages,
  };
};

export function GalleryGrid({ 
  limit = 6, 
  className = "", 
  onLoadMore,
  isLoading = false,
  selectedTags = [],
  searchQuery = "",
  currentPage = 1
}: GalleryGridProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [likedPhotos, setLikedPhotos] = useState<Set<string>>(new Set());

  // Memoize filtered photos to prevent unnecessary recalculations
  const filteredPhotos = useMemo(
    () => filterPhotos(mockPhotos, selectedTags, searchQuery),
    [selectedTags, searchQuery]
  );

  // Memoize pagination calculations
  const pagination = useMemo(
    () => calculatePagination(filteredPhotos, currentPage, limit),
    [filteredPhotos, currentPage, limit]
  );

  const { displayedPhotos, hasMore, totalPhotos } = pagination;

  /**
   * Toggles like status for a photo
   */
  const toggleLike = useCallback((photoId: string) => {
    setLikedPhotos(prev => {
      const newLiked = new Set(prev);
      newLiked.has(photoId) ? newLiked.delete(photoId) : newLiked.add(photoId);
      return newLiked;
    });
  }, []);

  return (
    <div className={`w-full ${className}`}>
      {/* Gallery Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayedPhotos.map((photo, index) => (
          <PhotoCard
            key={photo.id}
            photo={photo}
            index={index}
            isLiked={likedPhotos.has(photo.id)}
            onLike={() => toggleLike(photo.id)}
            onSelectPhoto={() => setSelectedPhoto(photo)}
          />
        ))}
      </div>

      {/* Empty State */}
      {displayedPhotos.length === 0 && (
        <EmptyState 
          hasFilters={selectedTags.length > 0 || searchQuery.length > 0}
        />
      )}

      {/* Load More Button */}
      {hasMore && onLoadMore && (
        <LoadMoreButton 
          isLoading={isLoading}
          displayedCount={displayedPhotos.length}
          totalCount={totalPhotos}
          onLoadMore={onLoadMore}
        />
      )}

      {/* Photo Detail Modal */}
      {selectedPhoto && (
        <PhotoDetailModal
          photo={selectedPhoto}
          onClose={() => setSelectedPhoto(null)}
        />
      )}
    </div>
  );
}

/**
 * Photo Card Component - Extracted for better maintainability
 */
interface PhotoCardProps {
  photo: Photo;
  index: number;
  isLiked: boolean;
  onLike: () => void;
  onSelectPhoto: () => void;
}

function PhotoCard({ 
  photo, 
  index, 
  isLiked, 
  onLike, 
  onSelectPhoto 
}: PhotoCardProps) {
  const likeCount = photo.likes + (isLiked ? 1 : 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="group relative card-elevated overflow-hidden"
    >
      {/* Photo Container */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <div className={`w-full h-full ${getGradientClass(index)}`} />
        
        {/* Overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300">
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <button
              onClick={onSelectPhoto}
              className="btn-secondary"
              aria-label={`View details for ${photo.title}`}
            >
              View Details
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <ActionButtons
          isLiked={isLiked}
          onLike={onLike}
          photoTitle={photo.title}
        />
      </div>

      {/* Photo Info */}
      <PhotoInfo photo={photo} likeCount={likeCount} />
    </motion.div>
  );
}

/**
 * Action Buttons Component
 */
interface ActionButtonsProps {
  isLiked: boolean;
  onLike: () => void;
  photoTitle: string;
}

function ActionButtons({ isLiked, onLike, photoTitle }: ActionButtonsProps) {
  const buttonBaseClasses = 'p-2 rounded-full backdrop-blur-sm transition-colors';
  const buttonInactiveClasses = 'bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700';
  
  return (
    <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
      <button
        onClick={onLike}
        className={`${buttonBaseClasses} ${
          isLiked
            ? 'bg-red-500 text-white'
            : buttonInactiveClasses
        }`}
        aria-label={isLiked ? 'Unlike photo' : 'Like photo'}
        aria-pressed={isLiked}
      >
        <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
      </button>
      <button
        className={`${buttonBaseClasses} ${buttonInactiveClasses}`}
        aria-label={`Download ${photoTitle}`}
      >
        <Download className="h-4 w-4" />
      </button>
      <button
        className={`${buttonBaseClasses} ${buttonInactiveClasses}`}
        aria-label={`Share ${photoTitle}`}
      >
        <Share2 className="h-4 w-4" />
      </button>
    </div>
  );
}

/**
 * Photo Info Component
 */
interface PhotoInfoProps {
  photo: Photo;
  likeCount: number;
}

function PhotoInfo({ photo, likeCount }: PhotoInfoProps) {
  const visibleTags = photo.tags.slice(0, 3);
  const hiddenTagCount = Math.max(0, photo.tags.length - 3);

  return (
    <div className="p-4">
      <h3 className="font-semibold text-slate-900 dark:text-white mb-2 truncate">
        {photo.title}
      </h3>
      
      {/* Tags */}
      <div className="flex flex-wrap gap-1 mb-3">
        {visibleTags.map(tag => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs rounded-full"
          >
            <Tag className="h-3 w-3" />
            {tag}
          </span>
        ))}
        {hiddenTagCount > 0 && (
          <span className="text-xs text-slate-500 px-2 py-1">
            +{hiddenTagCount} more
          </span>
        )}
      </div>

      {/* Stats */}
      <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1" aria-label={`${likeCount} likes`}>
            <Heart className="h-4 w-4" />
            {likeCount}
          </span>
          <span className="flex items-center gap-1" aria-label={`${photo.views} views`}>
            <Eye className="h-4 w-4" />
            {photo.views}
          </span>
          <span className="flex items-center gap-1" aria-label={`${photo.downloads} downloads`}>
            <Download className="h-4 w-4" />
            {photo.downloads}
          </span>
        </div>
      </div>

      {/* Photographer */}
      {photo.photographer && (
        <div className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          by {photo.photographer}
        </div>
      )}
    </div>
  );
}

/**
 * Empty State Component
 */
interface EmptyStateProps {
  hasFilters: boolean;
}

function EmptyState({ hasFilters }: EmptyStateProps) {
  return (
    <div className="text-center py-16">
      <div className="bg-slate-100 dark:bg-slate-800 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
        <Eye className="h-8 w-8 text-slate-400" />
      </div>
      <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-2">
        {hasFilters ? 'No photos match your filters' : 'No photos yet'}
      </h3>
      <p className="text-slate-500 dark:text-slate-400">
        {hasFilters 
          ? 'Try adjusting your search terms or selected tags' 
          : 'Upload your first photos to get started'
        }
      </p>
    </div>
  );
}

/**
 * Load More Button Component
 */
interface LoadMoreButtonProps {
  isLoading: boolean;
  displayedCount: number;
  totalCount: number;
  onLoadMore: () => void;
}

function LoadMoreButton({ 
  isLoading, 
  displayedCount, 
  totalCount, 
  onLoadMore 
}: LoadMoreButtonProps) {
  return (
    <div className="text-center mt-12">
      <button
        onClick={onLoadMore}
        disabled={isLoading}
        className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        aria-busy={isLoading}
      >
        {isLoading ? 'Loading...' : 'Load More Photos'}
      </button>
      <div className="mt-2 text-sm text-slate-500 dark:text-slate-400">
        Showing {displayedCount} of {totalCount} photos
      </div>
    </div>
  );
}

/**
 * Photo Detail Modal Component
 */
interface PhotoDetailModalProps {
  photo: Photo;
  onClose: () => void;
}

function PhotoDetailModal({ photo, onClose }: PhotoDetailModalProps) {
  return (
    <div 
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="bg-white dark:bg-slate-800 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 id="modal-title" className="text-2xl font-bold">{photo.title}</h2>
            <button
              onClick={onClose}
              className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
              aria-label="Close modal"
            >
              ✕
            </button>
          </div>
          <p className="text-slate-600 dark:text-slate-400">
            Photo details and larger view would be implemented here.
          </p>
        </div>
      </div>
    </div>
  );
