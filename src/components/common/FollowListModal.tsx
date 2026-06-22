import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { HiX, HiUser } from 'react-icons/hi';
import { userService } from '../../services/userService';
import { resolveAvatarUrl } from '../../utils/constants';
import { Skeleton } from '../ui/skeleton';
import type { User } from '../../types/user.type';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  username: string;
  type: 'followers' | 'following';
}

export const FollowListModal: React.FC<Props> = ({ isOpen, onClose, username, type }) => {
  const { data: users = [], isLoading } = useQuery<User[]>({
    queryKey: ['follow-list', username, type],
    queryFn: () =>
      type === 'followers'
        ? userService.getFollowers(username)
        : userService.getFollowing(username),
    enabled: isOpen && !!username,
  });

  if (!isOpen) return null;

  const title = type === 'followers' ? 'Followers' : 'Following';

  return (
    <div
      style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{ backgroundColor: 'var(--card)', borderRadius: '12px', width: '100%', maxWidth: '420px', maxHeight: '80vh', display: 'flex', flexDirection: 'column', border: '1px solid var(--border)', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
          <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: 'var(--foreground)' }}>
            {title}
          </h2>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted-foreground)', fontSize: '1.25rem', display: 'flex', padding: '0.25rem' }}
          >
            <HiX />
          </button>
        </div>

        <div style={{ overflowY: 'auto', padding: '0.75rem' }}>
          {isLoading ? (
            <div style={{ padding: '0.5rem' }}>
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', borderRadius: '8px' }}>
                  <Skeleton className="size-10 rounded-full" />
                  <div style={{ flex: 1 }}>
                    <Skeleton className="h-4 w-28 mb-1" />
                    <Skeleton className="h-3 w-40" />
                  </div>
                </div>
              ))}
            </div>
          ) : users.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--muted-foreground)', fontSize: '0.875rem' }}>
              {type === 'followers' ? 'Belum ada yang mengikuti user ini.' : 'User ini belum mengikuti siapapun.'}
            </div>
          ) : (
            users.map((u) => {
              const avatarSrc = resolveAvatarUrl(u.avatar_url);
              return (
                <Link
                  key={u.id}
                  to={`/users/${u.username}`}
                  onClick={onClose}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', borderRadius: '8px', textDecoration: 'none', color: 'inherit', transition: 'background 0.15s' }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--accent)')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', color: 'var(--muted-foreground)', overflow: 'hidden', flexShrink: 0 }}>
                    {avatarSrc ? (
                      <img src={avatarSrc} alt={u.username} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <HiUser />
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--foreground)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {u.username}
                    </div>
                    {u.bio && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: '0.1rem' }}>
                        {u.bio}
                      </div>
                    )}
                    <div style={{ fontSize: '0.7rem', color: '#818cf8', marginTop: '0.15rem', fontWeight: 500 }}>
                      {(u.reputation_points ?? 0).toLocaleString()} rep
                    </div>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
