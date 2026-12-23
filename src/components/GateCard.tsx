'use client';

import React from 'react';
import { Gate, GateDecision } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/Card';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { cn } from '@/lib/utils';
import { CheckCircle, XCircle, ArrowRight, RotateCcw, AlertCircle } from 'lucide-react';

interface GateCardProps {
  gate: Gate;
  decision?: GateDecision;
  onDecide?: (decision: GateDecision) => void;
  disabled?: boolean;
  showDetails?: boolean;
}

const GATE_COLORS = {
  D1: 'role.indentor',
  D2: 'role.indentor',
  D3: 'role.accounts',
  D4: 'role.compliance',
};

export function GateCard({ gate, decision = 'PENDING', onDecide, disabled, showDetails = true }: GateCardProps) {
  const gateColor = GATE_COLORS[gate.id] || 'role.procurement';
  const isDecided = decision !== 'PENDING';
  const isYes = decision === 'YES';
  const isNo = decision === 'NO';

  return (
    <Card
      variant={isDecided ? 'elevated' : 'outlined'}
      className={cn(
        'transition-all duration-300',
        'border-l-4',
        `border-l-[${gateColor}]`,
        isDecided && 'ring-2 ring-offset-2',
        isYes && 'ring-green-500',
        isNo && 'ring-red-500'
      )}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', `bg-[${gateColor}]/10 text-[${gateColor}]`)}>
              <AlertCircle className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg">{gate.name}</CardTitle>
              <Badge variant="role" roleColor={gateColor} size="sm">
                Owner: {gate.owner}
              </Badge>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant={isYes ? 'success' : isNo ? 'danger' : 'warning'}
              size="md"
              className="capitalize"
            >
              {decision.toLowerCase()}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <CardDescription className="mb-4 text-base font-medium">{gate.question}</CardDescription>
        
        {showDetails && (
          <div className="space-y-3 mb-4">
            <div className={cn('flex items-center gap-3 p-3 rounded-lg transition-all', isYes ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800' : 'bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700')}>
              <div className={cn('w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0', isYes ? 'bg-green-500' : 'bg-gray-200 dark:bg-gray-700')}>
                {isYes ? <CheckCircle className="h-5 w-5 text-white" /> : <ArrowRight className="h-5 w-5 text-gray-500" />}
              </div>
              <div className="flex-1">
                <p className={cn('font-medium', isYes ? 'text-green-700 dark:text-green-400' : 'text-gray-700 dark:text-gray-300')}>
                  YES Path
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">{gate.yesPath}</p>
              </div>
            </div>
            
            <div className={cn('flex items-center gap-3 p-3 rounded-lg transition-all', isNo ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800' : 'bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700')}>
              <div className={cn('w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0', isNo ? 'bg-red-500' : 'bg-gray-200 dark:bg-gray-700')}>
                {isNo ? <XCircle className="h-5 w-5 text-white" /> : <ArrowRight className="h-5 w-5 text-gray-500" />}
              </div>
              <div className="flex-1">
                <p className={cn('font-medium', isNo ? 'text-red-700 dark:text-red-400' : 'text-gray-700 dark:text-gray-300')}>
                  NO Path
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">{gate.noPath}</p>
              </div>
            </div>
          </div>
        )}

        {!isDecided && onDecide && !disabled && (
          <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button
              variant="success"
              className="flex-1"
              onClick={() => onDecide('YES')}
              disabled={disabled}
            >
              <CheckCircle className="h-4 w-4" />
              Approve (YES)
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              onClick={() => onDecide('NO')}
              disabled={disabled}
            >
              <XCircle className="h-4 w-4" />
              Reject (NO)
            </Button>
          </div>
        )}

        {isDecided && (
          <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => onDecide?.('PENDING')}
              disabled={disabled}
            >
              <RotateCcw className="h-4 w-4" />
              Reset Decision
            </Button>
            <Badge
              variant={isYes ? 'success' : 'danger'}
              className="flex-1 text-center py-2"
            >
              {isYes ? '✓ Approved - Forwarded' : '✗ Rejected - Returned'}
            </Badge>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function GateFlowVisualization({ gates, decisions }: { gates: Gate[]; decisions: Record<string, GateDecision> }) {
  return (
    <div className="space-y-4">
      {gates.map((gate, index) => {
        const decision = decisions[gate.id] || 'PENDING';
        const isLast = index === gates.length - 1;
        
        return (
          <div key={gate.id} className="relative">
            <GateCard gate={gate} decision={decision} showDetails={false} />
            {!isLast && (
              <div className="absolute left-14 top-full bottom-[-24px] w-0.5 bg-gray-200 dark:bg-gray-700" />
            )}
          </div>
        );
      })}
    </div>
  );
}