import React from 'react';
import { Brain, FileSearch, FileText, CheckCircle2 } from 'lucide-react';

export interface AgentTraceStep {
  type: 'thought' | 'tool_call' | 'tool_result' | 'final';
  content: string;
  tool?: string;
  args?: any;
  timestamp: number;
}

interface Props {
  trace: AgentTraceStep[];
  title?: string;
}

const iconFor = (step: AgentTraceStep) => {
  if (step.type === 'final') return <CheckCircle2 className="w-4 h-4 text-green-400" />;
  if (step.type === 'tool_call') return <FileSearch className="w-4 h-4 text-purple-400" />;
  if (step.type === 'tool_result') return <FileText className="w-4 h-4 text-blue-400" />;
  return <Brain className="w-4 h-4 text-yellow-400" />;
};

const labelFor = (step: AgentTraceStep) => {
  if (step.type === 'final') return 'Synthesized findings';
  if (step.type === 'tool_call') return `Tool: ${step.tool}`;
  if (step.type === 'tool_result') return 'Result';
  return 'Thought';
};

const AgentTrace: React.FC<Props> = ({ trace, title = 'Agent investigation trace' }) => {
  if (!trace || trace.length === 0) {
    return (
      <div className="glass p-6 rounded-2xl text-center text-gray-400" data-testid="agent-trace-empty">
        No agent trace recorded for this brief (OpenAI key was not provided during analysis).
      </div>
    );
  }

  return (
    <div className="glass-strong rounded-2xl p-6" data-testid="agent-trace">
      <div className="flex items-center gap-3 mb-4">
        <Brain className="w-5 h-5 text-purple-400" />
        <h3 className="text-lg font-bold text-white">{title}</h3>
        <span className="ml-auto text-xs text-gray-400">{trace.length} steps</span>
      </div>

      <ol className="space-y-3 max-h-[480px] overflow-y-auto pr-2">
        {trace.map((step, idx) => (
          <li
            key={idx}
            className="flex items-start gap-3 p-3 glass rounded-xl"
            data-testid={`trace-step-${idx}`}
          >
            <div className="flex-shrink-0 w-7 h-7 rounded-lg bg-gray-800/50 flex items-center justify-center">
              {iconFor(step)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold text-gray-300">{labelFor(step)}</span>
                <span className="text-xs text-gray-500">#{idx + 1}</span>
              </div>
              <p className="text-sm text-gray-200 whitespace-pre-wrap break-words">
                {step.content}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
};

export default AgentTrace;
