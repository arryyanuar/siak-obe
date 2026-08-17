"use client";

import React, { useEffect, useState } from 'react';
import { ReactFlow, Background, Controls, MarkerType, useNodesState, useEdgesState } from '@xyflow/react';
import { toPng } from 'html-to-image';
import '@xyflow/react/dist/style.css';

export default function CurriculumMap({ cplList, mkList }) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNodeData, setSelectedNodeData] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);


  // Collapsed Nodes State (DAG Collapse)
  const [collapsedNodeIds, setCollapsedNodeIds] = useState([]);

  useEffect(() => {
    const newNodes = [];
    const newEdges = [];

    let cplX = 50;
    const cplY = 50;

    let cpmkX = 50;
    const cpmkY = 200;

    let mkX = 50;
    const mkY = 500; // Geser MK lebih ke bawah agar ada ruang untuk Sub-CPMK

    let subX = 50;
    const subY = 350; // Posisi Sub-CPMK di antara CPMK dan MK

    // 1. CPL Nodes
    cplList.forEach((cpl, index) => {
      newNodes.push({
        id: `cpl-${cpl.id}`,
        data: { 
          id: `cpl-${cpl.id}`,
          label: `CPL: ${cpl.code}`,
          title: cpl.code,
          description: cpl.description,
          type: 'CPL'
        },
        position: { x: cplX + (index * 200), y: cplY },
        style: { 
          background: 'rgba(59, 130, 246, 0.2)', // Blue
          color: '#60a5fa', 
          border: '1px solid rgba(59, 130, 246, 0.5)',
          borderRadius: '8px',
          fontWeight: 'bold',
          width: 150,
          padding: 10,
          textAlign: 'center',
          cursor: 'pointer'
        },
      });

      // 2. CPMK Nodes (if they belong to this CPL)
      if (cpl.cpmks && cpl.cpmks.length > 0) {
        cpl.cpmks.forEach((cpmk) => {
          const cpmkNodeId = `cpmk-${cpmk.id}`;
          
          // Only add CPMK node if it's not already added
          if (!newNodes.find(n => n.id === cpmkNodeId)) {
            newNodes.push({
              id: cpmkNodeId,
              data: { 
                id: cpmkNodeId,
                label: `CPMK: ${cpmk.code}`,
                title: cpmk.code,
                description: cpmk.description || "Tidak ada deskripsi spesifik.",
                type: 'CPMK'
              },
              position: { x: cpmkX, y: cpmkY },
              style: { 
                background: 'rgba(168, 85, 247, 0.2)', // Purple
                color: '#c084fc', 
                border: '1px solid rgba(168, 85, 247, 0.5)',
                borderRadius: '8px',
                fontWeight: 'bold',
                width: 120,
                padding: 10,
                textAlign: 'center',
                cursor: 'pointer'
              },
            });
            cpmkX += 160; // Increment X for next CPMK
          }

          // Edge: CPL -> CPMK
          newEdges.push({
            id: `e-cpl-${cpl.id}-cpmk-${cpmk.id}`,
            source: `cpl-${cpl.id}`,
            target: cpmkNodeId,
            animated: true,
            style: { stroke: '#60a5fa', strokeWidth: 2 },
            markerEnd: { type: MarkerType.ArrowClosed, color: '#60a5fa' },
          });

          // 2.5 Sub-CPMK Nodes
          if (cpmk.subCpmk && cpmk.subCpmk.length > 0) {
            cpmk.subCpmk.forEach((sub) => {
              const subNodeId = `subcpmk-${sub.id}`;
              
              if (!newNodes.find(n => n.id === subNodeId)) {
                newNodes.push({
                  id: subNodeId,
                  data: {
                    id: subNodeId,
                    label: `Sub: ${sub.code}`,
                    title: sub.code,
                    description: `${sub.description} (Bobot: ${sub.weight}%)`,
                    type: 'Sub-CPMK'
                  },
                  position: { x: subX, y: subY },
                  style: {
                    background: 'rgba(245, 158, 11, 0.2)', // Amber/Orange
                    color: '#fbbf24',
                    border: '1px solid rgba(245, 158, 11, 0.5)',
                    borderRadius: '8px',
                    fontWeight: 'bold',
                    width: 120,
                    padding: 10,
                    textAlign: 'center',
                    cursor: 'pointer'
                  }
                });
                subX += 140; // Increment X
              }

              // Edge: CPMK -> Sub-CPMK
              newEdges.push({
                id: `e-cpmk-${cpmk.id}-sub-${sub.id}`,
                source: cpmkNodeId,
                target: subNodeId,
                animated: true,
                style: { stroke: '#fbbf24', strokeWidth: 2 },
                markerEnd: { type: MarkerType.ArrowClosed, color: '#fbbf24' },
              });
            });
          }
        });
      }
    });

    // 3. MK Nodes
    mkList.forEach((mk, index) => {
      const mkNodeId = `mk-${mk.id}`;
      newNodes.push({
        id: mkNodeId,
        data: { 
          id: mkNodeId,
          label: `MK: ${mk.code}`,
          title: mk.name,
          description: mk.description || `Mata Kuliah ${mk.name} dengan bobot ${mk.credits} SKS.`,
          type: 'Mata Kuliah'
        },
        position: { x: mkX + (index * 200), y: mkY },
        style: { 
          background: 'rgba(16, 185, 129, 0.2)', // Emerald
          color: '#34d399', 
          border: '1px solid rgba(16, 185, 129, 0.5)',
          borderRadius: '8px',
          fontWeight: 'bold',
          width: 150,
          padding: 10,
          textAlign: 'center',
          cursor: 'pointer'
        },
      });

      if (mk.cpmk && mk.cpmk.length > 0) {
        mk.cpmk.forEach((cpmk) => {
          newEdges.push({
            id: `e-cpmk-${cpmk.id}-mk-${mk.id}`,
            source: `cpmk-${cpmk.id}`,
            target: mkNodeId,
            animated: true,
            style: { stroke: '#34d399', strokeWidth: 2, strokeDasharray: '5,5' }, // putus-putus
            markerEnd: { type: MarkerType.ArrowClosed, color: '#34d399' },
          });
        });
      }
    });

    // --- DAG COLLAPSE LOGIC ---
    const hidden = new Set();
    const parentsMap = {};
    
    newEdges.forEach(e => {
      if (!parentsMap[e.target]) parentsMap[e.target] = [];
      parentsMap[e.target].push(e.source);
    });

    let changed = true;
    while(changed) {
      changed = false;
      newNodes.forEach(n => {
        if (!hidden.has(n.id) && !collapsedNodeIds.includes(n.id)) {
          const parents = parentsMap[n.id] || [];
          if (parents.length > 0) {
            // Sembunyikan jika SEMUA parent-nya hidden ATAU collapsed
            const allParentsHiddenOrCollapsed = parents.every(p => hidden.has(p) || collapsedNodeIds.includes(p));
            if (allParentsHiddenOrCollapsed) {
              hidden.add(n.id);
              changed = true;
            }
          }
        }
      });
    }

    const finalNodes = newNodes.map(n => {
      let isCollapsed = collapsedNodeIds.includes(n.id);
      return {
        ...n,
        hidden: hidden.has(n.id),
        data: {
          ...n.data,
          label: isCollapsed ? `${n.data.label} [+]` : n.data.label
        },
        style: isCollapsed ? { ...n.style, borderStyle: 'dashed', borderWidth: '2px', opacity: 0.8 } : n.style
      };
    });

    const finalEdges = newEdges.map(e => ({
      ...e,
      hidden: hidden.has(e.source) || hidden.has(e.target)
    }));

    setNodes(finalNodes);
    setEdges(finalEdges);
  }, [cplList, mkList, collapsedNodeIds, setNodes, setEdges]);

  const handleNodeClick = (event, node) => {
    setSelectedNodeData(node.data);
  };

  const handleNodeDoubleClick = (event, node) => {
    toggleCollapse(node.id);
  };

  const toggleCollapse = (nodeId) => {
    setCollapsedNodeIds(prev => {
      if (prev.includes(nodeId)) {
        return prev.filter(id => id !== nodeId);
      } else {
        return [...prev, nodeId];
      }
    });
  };

  const closePopup = () => {
    setSelectedNodeData(null);
  };

  const handleExport = () => {
    const flowElem = document.querySelector('.react-flow');
    if (!flowElem) return;

    // Tambahkan style sementara agar background menjadi gelap saat diexport
    toPng(flowElem, {
      backgroundColor: '#0f172a', // slate-950 color
      filter: (node) => {
        // Abaikan elemen kontrol (tombol zoom dll) di hasil export
        if (node?.classList?.contains('react-flow__controls') || node?.classList?.contains('export-ignore')) {
          return false;
        }
        return true;
      },
    }).then((dataUrl) => {
      const link = document.createElement('a');
      link.download = 'peta-kurikulum-siak-obe.png';
      link.href = dataUrl;
      link.click();
    }).catch((err) => {
      console.error('Gagal mengekspor gambar:', err);
      alert('Gagal mengekspor gambar. Pastikan Anda menjalankan ini di browser modern.');
    });
  };

  if (nodes.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-slate-500">
        Silakan tambahkan CPL dan mapping CPMK untuk melihat Peta Visual.
      </div>
    );
  }

  const containerClasses = isFullscreen 
    ? "fixed inset-0 z-50 bg-slate-950 p-6 flex flex-col" 
    : "w-full h-full relative";

  return (
    <div className={containerClasses} style={!isFullscreen ? { width: '100%', height: '100%', position: 'relative' } : {}}>
      {isFullscreen && (
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-white">Peta Kurikulum Terkini (Visual)</h2>
        </div>
      )}


      {/* Container Tombol Kanan Atas (Diberi class export-ignore agar tidak ikut terfoto jika tak sengaja masuk) */}
      <div className="absolute top-4 right-4 z-10 flex gap-2 export-ignore">
        {/* Tombol Export PNG */}
        <button 
          onClick={handleExport}
          className="bg-slate-800/80 hover:bg-slate-700 backdrop-blur text-slate-300 p-2 rounded-lg border border-slate-700 transition-colors flex items-center gap-2 shadow-lg"
          title="Download Peta sebagai Gambar (PNG)"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
          <span className="text-sm font-medium">Export Image</span>
        </button>

        {/* Tombol Toggle Fullscreen */}
        <button 
          onClick={() => setIsFullscreen(!isFullscreen)}
          className="bg-slate-800/80 hover:bg-slate-700 backdrop-blur text-slate-300 p-2 rounded-lg border border-slate-700 transition-colors flex items-center gap-2 shadow-lg"
          title={isFullscreen ? "Kembali ke mode normal" : "Perbesar layar (Fullscreen)"}
        >
          {isFullscreen ? (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>
              <span className="text-sm font-medium">Attach</span>
            </>
          ) : (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
              <span className="text-sm font-medium">Detach</span>
            </>
          )}
        </button>
      </div>

      <div className="flex-1 relative w-full h-full rounded-xl overflow-hidden">
        <ReactFlow 
          nodes={nodes} 
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={handleNodeClick}
          onNodeDoubleClick={handleNodeDoubleClick}
          fitView
          className="bg-slate-900/50"
        >
          <Background color="#334155" gap={16} />
          <Controls className="bg-slate-800 border-slate-700 fill-white" />
        </ReactFlow>

        {/* Popup Deskripsi Node */}
        {selectedNodeData && (
          <div className="absolute top-16 right-4 z-10 w-80 bg-slate-800/95 backdrop-blur-xl border border-slate-700 rounded-xl p-5 shadow-2xl transition-all animate-in fade-in slide-in-from-right-4 export-ignore">
            <div className="flex justify-between items-start mb-3">
              <div>
                <span className="text-xs font-semibold text-blue-400 bg-blue-500/10 px-2 py-1 rounded">
                  {selectedNodeData.type}
                </span>
                <h3 className="text-white font-bold text-lg mt-2">{selectedNodeData.title}</h3>
              </div>
              <button 
                onClick={closePopup}
                className="text-slate-400 hover:text-white bg-slate-700/50 hover:bg-slate-700 rounded-full w-8 h-8 flex items-center justify-center transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="text-slate-300 text-sm leading-relaxed max-h-60 overflow-y-auto pr-2">
              {selectedNodeData.description}
            </div>
            <button 
              onClick={() => toggleCollapse(selectedNodeData.id)}
              className={`mt-4 w-full font-medium py-1.5 rounded-lg text-sm transition-colors border ${collapsedNodeIds.includes(selectedNodeData.id) ? 'bg-slate-800 border-blue-500 text-blue-400 hover:bg-slate-700' : 'bg-slate-700 border-slate-600 text-white hover:bg-slate-600'}`}
            >
              {collapsedNodeIds.includes(selectedNodeData.id) ? 'Tampilkan Anak Node' : 'Sembunyikan Anak Node'}
            </button>
            <p className="text-[10px] text-slate-500 mt-2 text-center">Tips: Klik-ganda (Double-click) node di peta untuk akses cepat</p>
          </div>
        )}
      </div>
    </div>
  );
}
