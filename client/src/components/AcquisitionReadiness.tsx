import React from 'react';
import { Award, Scale, Calendar, Star, GitFork, TrendingUp } from 'lucide-react';

interface Breakdown {
  code_quality?: number;
  documentation?: number;
  ip_clarity?: number;
  maintainer_signal?: number;
  product_fit?: number;
}

interface Props {
  acquisitionReadiness?: {
    score: number;
    breakdown?: Breakdown | null;
    license?: string | null;
    lastPushed?: string | null;
    stars?: number;
    forks?: number;
  };
  agent?: {
    strengths?: string[];
    risks?: string[];
    three_horizon_plan?: {
      h1_30_days?: string[];
      h2_90_days?: string[];
      h3_12_months?: string[];
    };
  } | null;
}

const scoreColor = (n: number) => {
  if (n >= 75) return 'from-green-400 to-emerald-500';
  if (n >= 50) return 'from-yellow-400 to-orange-400';
  return 'from-orange-400 to-red-500';
};

const Bar: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <div>
    <div className="flex justify-between text-sm mb-1">
      <span className="text-gray-300">{label}</span>
      <span className="text-white font-bold">{Math.round(value)}</span>
    </div>
    <div className="h-2 rounded-full bg-gray-800 overflow-hidden">
      <div
        className={`h-full bg-gradient-to-r ${scoreColor(value)}`}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  </div>
);

const AcquisitionReadiness: React.FC<Props> = ({ acquisitionReadiness, agent }) => {
  const score = acquisitionReadiness?.score ?? 0;
  const breakdown = acquisitionReadiness?.breakdown || null;

  return (
    <div className="space-y-6" data-testid="acquisition-readiness">
      <div className="glass-strong rounded-2xl p-8">
        <div className="flex flex-col md:flex-row gap-6 items-center md:items-start">
          <div
            className={`w-32 h-32 rounded-full bg-gradient-to-br ${scoreColor(score)} flex items-center justify-center glow-neon flex-shrink-0`}
          >
            <div className="text-center">
              <div className="text-3xl font-black text-white" data-testid="text-acquisition-score">
                {score}
              </div>
              <div className="text-xs text-white/80">/ 100</div>
            </div>
          </div>
          <div className="flex-1 w-full">
            <div className="flex items-center gap-2 mb-3">
              <Award className="w-5 h-5 text-yellow-400" />
              <h3 className="text-2xl font-bold text-white">Acquisition Readiness</h3>
            </div>
            <p className="text-gray-300 mb-4">
              How prepared this repo is to be picked up, audited, and operated by a third party.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              <div className="glass p-3 rounded-lg">
                <Scale className="w-4 h-4 text-blue-400 mb-1" />
                <div className="text-xs text-gray-400">License</div>
                <div className="text-white font-bold">{acquisitionReadiness?.license || 'None'}</div>
              </div>
              <div className="glass p-3 rounded-lg">
                <Calendar className="w-4 h-4 text-blue-400 mb-1" />
                <div className="text-xs text-gray-400">Last push</div>
                <div className="text-white font-bold">
                  {acquisitionReadiness?.lastPushed
                    ? new Date(acquisitionReadiness.lastPushed).toLocaleDateString()
                    : '—'}
                </div>
              </div>
              <div className="glass p-3 rounded-lg">
                <Star className="w-4 h-4 text-yellow-400 mb-1" />
                <div className="text-xs text-gray-400">Stars</div>
                <div className="text-white font-bold">{acquisitionReadiness?.stars ?? 0}</div>
              </div>
              <div className="glass p-3 rounded-lg">
                <GitFork className="w-4 h-4 text-purple-400 mb-1" />
                <div className="text-xs text-gray-400">Forks</div>
                <div className="text-white font-bold">{acquisitionReadiness?.forks ?? 0}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {breakdown && (
        <div className="glass-strong rounded-2xl p-6">
          <h4 className="text-lg font-bold text-white mb-4">Score breakdown</h4>
          <div className="space-y-4">
            <Bar label="Code quality" value={breakdown.code_quality ?? 0} />
            <Bar label="Documentation" value={breakdown.documentation ?? 0} />
            <Bar label="IP clarity" value={breakdown.ip_clarity ?? 0} />
            <Bar label="Maintainer signal" value={breakdown.maintainer_signal ?? 0} />
            <Bar label="Product fit" value={breakdown.product_fit ?? 0} />
          </div>
        </div>
      )}

      {agent?.three_horizon_plan && (
        <div className="glass-strong rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-blue-400" />
            <h4 className="text-lg font-bold text-white">Three-horizon plan</h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { label: 'Next 30 days', items: agent.three_horizon_plan.h1_30_days, color: 'text-green-400' },
              { label: 'Next 90 days', items: agent.three_horizon_plan.h2_90_days, color: 'text-yellow-400' },
              { label: 'Next 12 months', items: agent.three_horizon_plan.h3_12_months, color: 'text-purple-400' },
            ].map((h) => (
              <div key={h.label} className="glass p-4 rounded-xl">
                <div className={`text-sm font-bold mb-2 ${h.color}`}>{h.label}</div>
                <ul className="space-y-2 text-sm text-gray-300">
                  {(h.items || []).map((it, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-gray-500">•</span>
                      <span>{it}</span>
                    </li>
                  ))}
                  {(!h.items || h.items.length === 0) && (
                    <li className="text-gray-500 text-xs italic">(no items)</li>
                  )}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {(agent?.strengths || agent?.risks) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {agent?.strengths && (
            <div className="glass-strong rounded-2xl p-6">
              <h4 className="text-lg font-bold text-green-400 mb-3">Strengths</h4>
              <ul className="space-y-2 text-sm text-gray-200">
                {agent.strengths.map((s, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-green-400">+</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {agent?.risks && (
            <div className="glass-strong rounded-2xl p-6">
              <h4 className="text-lg font-bold text-red-400 mb-3">Risks</h4>
              <ul className="space-y-2 text-sm text-gray-200">
                {agent.risks.map((r, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-red-400">!</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AcquisitionReadiness;
