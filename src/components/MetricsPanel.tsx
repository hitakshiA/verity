'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { TrendingUp, Clock, DollarSign, Target, Zap } from 'lucide-react';

interface MetricsPanelProps {
  showImprovement?: boolean;
}

export function MetricsPanel({ showImprovement = false }: MetricsPanelProps) {
  const metrics = {
    before: {
      followUpRate: 32.7,
      avgTime: 40,
      completeness: 34,
      costPerFU: 25,
    },
    after: {
      followUpRate: 70,
      avgTime: 5,
      completeness: 92,
      costPerFU: 2,
    },
  };

  const current = showImprovement ? metrics.after : metrics.before;
  const improvement = {
    followUpRate: metrics.after.followUpRate - metrics.before.followUpRate,
    avgTime: metrics.before.avgTime - metrics.after.avgTime,
    completeness: metrics.after.completeness - metrics.before.completeness,
    costPerFU: metrics.before.costPerFU - metrics.after.costPerFU,
  };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Follow-Up Success Rate */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Target className="h-4 w-4" />
            Follow-Up Rate
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold">{current.followUpRate}%</span>
            {showImprovement && (
              <span className="text-sm text-green-600 flex items-center">
                <TrendingUp className="h-3 w-3 mr-1" />
                +{improvement.followUpRate.toFixed(1)}%
              </span>
            )}
          </div>
          <Progress value={current.followUpRate} className="mt-2 h-2" />
          <p className="text-xs text-muted-foreground mt-1">
            {showImprovement ? 'After SafeVoice' : 'Industry baseline'}
          </p>
        </CardContent>
      </Card>

      {/* Average Time */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Avg. Call Time
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold">{current.avgTime}</span>
            <span className="text-sm text-muted-foreground">min</span>
            {showImprovement && (
              <span className="text-sm text-green-600 flex items-center">
                <TrendingUp className="h-3 w-3 mr-1" />
                -{improvement.avgTime} min
              </span>
            )}
          </div>
          <Progress value={100 - (current.avgTime / 40) * 100} className="mt-2 h-2" />
          <p className="text-xs text-muted-foreground mt-1">
            {showImprovement ? '87.5% faster' : 'Manual follow-up'}
          </p>
        </CardContent>
      </Card>

      {/* Case Completeness */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Completeness
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold">{current.completeness}%</span>
            {showImprovement && (
              <span className="text-sm text-green-600 flex items-center">
                <TrendingUp className="h-3 w-3 mr-1" />
                +{improvement.completeness}%
              </span>
            )}
          </div>
          <Progress value={current.completeness} className="mt-2 h-2" />
          <p className="text-xs text-muted-foreground mt-1">
            {showImprovement ? 'Post AI follow-up' : 'Initial report avg.'}
          </p>
        </CardContent>
      </Card>

      {/* Cost Per Follow-Up */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            Cost Per FU
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold">${current.costPerFU}</span>
            {showImprovement && (
              <span className="text-sm text-green-600 flex items-center">
                <TrendingUp className="h-3 w-3 mr-1" />
                -${improvement.costPerFU}
              </span>
            )}
          </div>
          <Progress value={100 - (current.costPerFU / 25) * 100} className="mt-2 h-2" />
          <p className="text-xs text-muted-foreground mt-1">
            {showImprovement ? '92% cost reduction' : 'Manual process'}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
