import React, { useState, useMemo, useCallback } from 'react';
import ReactFlow, { 
  Background, 
  Controls, 
  Handle, 
  Position 
} from 'reactflow';
import type { Node, Edge } from 'reactflow';
import 'reactflow/dist/style.css';
import { useStore } from '../store/useStore';
import { Network, Sparkles, Brain, Info, CheckCircle2 } from 'lucide-react';

// Custom Node Component
const CustomInterestNode = ({ data }: { data: any }) => {
  const isRoot = data.isRoot;
  const isSecondary = data.isSecondary;

  return (
    <div className={`p-4 rounded-xl border transition-all cursor-pointer shadow-lg min-w-[160px] text-center ${
      isRoot 
        ? 'bg-purple-950/90 border-purple-500 text-white glow-accent' 
        : isSecondary 
          ? 'bg-surface-800/90 border-brand-500/50 text-slate-100' 
          : 'bg-surface-900/80 border-slate-700 text-slate-300'
    }`}>
      <Handle type="target" position={Position.Top} className="!bg-purple-500" />
      
      <div className="text-[10px] font-mono uppercase tracking-wider mb-1 text-slate-400">
        {isRoot ? '★ Primary Interest' : isSecondary ? 'Secondary Domain' : 'Observed Topic'}
      </div>
      
      <div className="font-bold text-sm leading-tight mb-2">
        {data.label}
      </div>

      <div className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-mono">
        <span>Strength:</span>
        <span className="font-bold text-brand-300">{Math.round(data.strength * 100)}%</span>
      </div>

      <Handle type="source" position={Position.Bottom} className="!bg-brand-500" />
    </div>
  );
};

const nodeTypes = {
  interestNode: CustomInterestNode,
};

export const InterestGraph: React.FC = () => {
  const { currentAnalysis } = useStore();
  const [selectedNode, setSelectedNode] = useState<any>(null);

  const rawNodes = currentAnalysis?.interest_profile.graph_nodes || [
    { id: 'root', label: 'Software Engineering', interest: 'Software Engineering', strength: 0.92, parent: null, evidence: ['Primary interest inferred with 92% strength'] },
    { id: 'sec_0', label: 'Programming', interest: 'Programming', strength: 0.85, parent: 'root', evidence: ['Secondary interest: 85% strength'] },
    { id: 'sec_1', label: 'Developer Careers', interest: 'Developer Careers', strength: 0.80, parent: 'root', evidence: ['Secondary interest: 80% strength'] },
    { id: 'sec_2', label: 'Hardware', interest: 'Hardware', strength: 0.65, parent: 'root', evidence: ['Secondary interest: 65% strength'] },
    { id: 'sec_3', label: 'AI & ML', interest: 'AI & ML', strength: 0.60, parent: 'root', evidence: ['Secondary interest: 60% strength'] },
    { id: 'topic_0', label: 'Java', interest: 'Java', strength: 0.95, parent: 'sec_0', evidence: ['Observed topic with 95% completion'] },
    { id: 'topic_1', label: 'Coding Interviews', interest: 'Coding Interviews', strength: 0.92, parent: 'sec_1', evidence: ['Observed topic with 92% completion'] },
    { id: 'topic_2', label: 'Laptop Comparison', interest: 'Laptop Comparison', strength: 0.78, parent: 'sec_2', evidence: ['Observed topic with 78% completion'] },
  ];

  // Convert raw nodes/edges into ReactFlow structure
  const { nodes, edges } = useMemo(() => {
    // Find tree structure to compute dynamic layout positions
    const rootNodes = rawNodes.filter(n => !n.parent);
    const secondaryNodes = rawNodes.filter(n => n.parent && rootNodes.some(r => r.id === n.parent));
    
    // Group topic nodes by secondary parent ID
    const topicsBySecondary: Record<string, typeof rawNodes> = {};
    rawNodes.forEach(n => {
      if (n.parent && secondaryNodes.some(s => s.id === n.parent)) {
        if (!topicsBySecondary[n.parent]) {
          topicsBySecondary[n.parent] = [];
        }
        topicsBySecondary[n.parent].push(n);
      }
    });

    const positions: Record<string, { x: number; y: number }> = {};
    
    // Root position at top center
    if (rootNodes.length > 0) {
      const rootId = rootNodes[0].id;
      positions[rootId] = { x: 350, y: 30 };
    }

    // Secondary nodes positioned horizontally
    const secCount = secondaryNodes.length;
    const canvasWidth = 800;
    const secSpacing = secCount > 1 ? canvasWidth / (secCount + 1) : 400;

    secondaryNodes.forEach((secNode, secIdx) => {
      const secX = secCount > 1 ? (secIdx + 1) * secSpacing - 80 : 350;
      const secY = 180;
      positions[secNode.id] = { x: secX, y: secY };

      // Layout topics directly underneath each secondary node
      const topics = topicsBySecondary[secNode.id] || [];
      const topicCount = topics.length;
      const topicSpacing = 160; // horizontal separation
      const startX = secX - ((topicCount - 1) * topicSpacing) / 2;

      topics.forEach((topicNode, topicIdx) => {
        const topicX = startX + topicIdx * topicSpacing;
        const topicY = 340;
        positions[topicNode.id] = { x: topicX, y: topicY };
      });
    });

    const flowNodes: Node[] = rawNodes.map((n, idx) => {
      const pos = positions[n.id] || { x: (idx % 4) * 200 + 50, y: Math.floor(idx / 4) * 160 + 50 };
      return {
        id: n.id,
        type: 'interestNode',
        position: pos,
        data: {
          ...n,
          isRoot: n.id === 'root' || !n.parent,
          isSecondary: n.id.startsWith('sec_'),
        },
      };
    });

    const flowEdges: Edge[] = [];
    rawNodes.forEach((n) => {
      if (n.parent) {
        flowEdges.push({
          id: `e-${n.parent}-${n.id}`,
          source: n.parent,
          target: n.id,
          animated: true,
          style: { stroke: '#38bdf8', strokeWidth: 2 },
        });
      }
    });

    return { nodes: flowNodes, edges: flowEdges };
  }, [rawNodes]);

  const onNodeClick = useCallback((_: any, node: Node) => {
    setSelectedNode(node.data);
  }, []);

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
            <Network className="w-6 h-6 text-brand-400" />
            <span>Interactive Interest Graph</span>
          </h1>
          <p className="text-sm text-slate-400">
            Hierarchical representation of inferred primary interest, secondary domains, and observed topic nodes.
          </p>
        </div>
      </div>

      {/* Main Canvas + Inspector Sidebar */}
      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* React Flow Canvas Container */}
        <div className="lg:col-span-2 glass-panel rounded-2xl h-[520px] overflow-hidden relative border border-white/10">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodeClick={onNodeClick}
            fitView
            attributionPosition="bottom-left"
          >
            <Background color="#1e2d50" gap={20} size={1} />
            <Controls />
          </ReactFlow>

          <div className="absolute top-4 left-4 glass-pill px-3 py-1.5 rounded-lg text-[11px] font-mono text-slate-300 flex items-center space-x-2">
            <Info className="w-3.5 h-3.5 text-brand-400" />
            <span>Click any node to inspect evidence & recommendation opportunities</span>
          </div>
        </div>

        {/* Node Detail Inspector Panel */}
        <div className="glass-panel p-6 rounded-2xl space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center space-x-2 mb-4 border-b border-white/10 pb-3">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>Node Inspector</span>
            </h3>

            {selectedNode ? (
              <div className="space-y-4 text-xs">
                <div>
                  <div className="text-slate-400 text-[10px] uppercase font-mono">Selected Node</div>
                  <div className="text-lg font-bold text-white">{selectedNode.label}</div>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-800">
                  <span className="text-slate-300">Node Strength</span>
                  <span className="font-mono text-brand-400 font-bold">{Math.round(selectedNode.strength * 100)}%</span>
                </div>

                <div className="space-y-1.5">
                  <div className="text-slate-300 font-semibold">Supporting Evidence:</div>
                  <ul className="space-y-1 text-slate-400">
                    {selectedNode.evidence?.map((ev: string, i: number) => (
                      <li key={i} className="flex items-start space-x-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                        <span>{ev}</span>
                      </li>
                    )) || <li>Observed in interaction dataset</li>}
                  </ul>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-white/10">
                  <div className="text-slate-300 font-semibold">Recommendation Opportunities:</div>
                  <p className="text-slate-400 leading-normal">
                    This node connects to backend system design, algorithm patterns, and developer setup recommendations.
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400 text-xs space-y-2">
                <Brain className="w-8 h-8 text-slate-600 mx-auto" />
                <p>Click on any node in the graph to view detailed evidence and strength analysis.</p>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-white/10 text-[11px] font-mono text-slate-400">
            Node sizes & positions represent hierarchical interest strength.
          </div>
        </div>

      </div>

    </div>
  );
};
