'use client';

import React from 'react';
import { Role } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/Card';
import { Badge } from './ui/Badge';
import { cn } from '@/lib/utils';
import { CheckCircle, XCircle, ArrowRight, AlertTriangle } from 'lucide-react';

interface RoleCardProps {
  role: Role;
  isActive?: boolean;
  onClick?: () => void;
  compact?: boolean;
}

export function RoleCard({ role, isActive, onClick, compact = false }: RoleCardProps) {
  const roleColorClass = role.color.replace('role.', '');
  
  return (
    <Card
      variant={isActive ? 'elevated' : 'outlined'}
      className={cn(
        'transition-all duration-300 cursor-pointer hover:shadow-md',
        'border-l-4',
        `border-l-[${role.color}]`,
        isActive && 'ring-2 ring-offset-2',
        isActive && `ring-[${role.color}]`,
        onClick && 'hover:-translate-y-1',
        compact && 'min-h-[200px]'
      )}
      onClick={onClick}
      onKeyDown={(e) => e.key === 'Enter' && onClick?.()}
      tabIndex={onClick ? 0 : undefined}
      role={onClick ? 'button' : undefined}
      aria-pressed={isActive}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'w-10 h-10 rounded-lg flex items-center justify-center',
                `bg-[${role.color}]/10 text-[${role.color}]`
              )}
            >
              <role.icon className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg">{role.name}</CardTitle>
              <Badge variant="role" roleColor={role.color} size="sm">
                {role.gatesOwned.length > 0 ? `Owns: ${role.gatesOwned.join(', ')}` : 'No gates'}
              </Badge>
            </div>
          </div>
          {isActive && (
            <div className={cn('w-3 h-3 rounded-full', `bg-[${role.color}]`)} />
          )}
        </div>
      </CardHeader>
      <CardContent>
        <CardDescription className="mb-4">{role.description}</CardDescription>
        <div className="space-y-2">
          {role.responsibilities.slice(0, compact ? 3 : 5).map((resp, idx) => (
            <div key={idx} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
              <span className={cn('mt-1 flex-shrink-0', `text-[${role.color}]`)}>
                {idx < role.gatesOwned.length ? <CheckCircle className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
              </span>
              <span>{resp}</span>
            </div>
          ))}
          {role.responsibilities.length > (compact ? 3 : 5) && (
            <div className="text-sm text-gray-500 dark:text-gray-400 italic">
              +{role.responsibilities.length - (compact ? 3 : 5)} more responsibilities
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function RoleDetailPanel({ role, onClose }: { role: Role; onClose: () => void }) {
  const roleColorClass = role.color.replace('role.', '');
  
  return (
    <div className="animate-slide-in">
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className={cn('w-14 h-14 rounded-xl flex items-center justify-center', `bg-[${role.color}]/10 text-[${role.color}]`)}>
            <role.icon className="h-7 w-7" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{role.name}</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-1">{role.description}</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          aria-label="Close panel"
        >
          <XCircle className="h-6 w-6" />
        </button>
      </div>
      
      {role.gatesOwned.length > 0 && (
        <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Gates Owned
          </h3>
          <div className="flex flex-wrap gap-2">
            {role.gatesOwned.map((gateId) => (
              <Badge key={gateId} variant="role" roleColor={role.color} size="md">
                {gateId}
              </Badge>
            ))}
          </div>
        </div>
      )}
      
      <div>
        <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">Responsibilities</h3>
        <ul className="space-y-3">
          {role.responsibilities.map((resp, idx) => (
            <li key={idx} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
              <span className={cn('mt-0.5 flex-shrink-0', `text-[${role.color}]`)}>
                <CheckCircle className="h-5 w-5" />
              </span>
              <span className="text-gray-700 dark:text-gray-300">{resp}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}