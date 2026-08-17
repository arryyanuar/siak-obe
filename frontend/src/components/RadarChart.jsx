"use client";

import React from 'react';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

export default function RadarChart({ data }) {
  const chartData = {
    labels: data.map((d) => d.cplCode), // ['CPL-1', 'CPL-2', 'CPL-3', 'CPL-4', 'CPL-5']
    datasets: [
      {
        label: 'Capaian Mahasiswa (%)',
        data: data.map((d) => d.score), // [85, 90, 78, 92, 88]
        backgroundColor: 'rgba(59, 130, 246, 0.4)', // Tailwind blue-500 with opacity
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 2,
        pointBackgroundColor: 'rgba(59, 130, 246, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(59, 130, 246, 1)',
      },
      {
        label: 'Target Lulusan (%)',
        data: data.map((d) => d.target), // [80, 80, 80, 80, 80]
        backgroundColor: 'rgba(239, 68, 68, 0.1)', // Tailwind red-500
        borderColor: 'rgba(239, 68, 68, 0.6)',
        borderWidth: 2,
        borderDash: [5, 5],
        pointRadius: 0,
        fill: true,
      },
    ],
  };

  const options = {
    scales: {
      r: {
        angleLines: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
        pointLabels: {
          color: 'rgba(255, 255, 255, 0.7)',
          font: {
            size: 14,
            family: "'Inter', sans-serif"
          }
        },
        ticks: {
          color: 'rgba(255, 255, 255, 0.5)',
          backdropColor: 'transparent',
          min: 0,
          max: 100,
          stepSize: 20
        }
      },
    },
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: 'rgba(255, 255, 255, 0.9)',
          font: {
            family: "'Inter', sans-serif"
          }
        }
      }
    }
  };

  return (
    <div className="relative w-full aspect-square max-w-lg mx-auto bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl transition-all hover:shadow-blue-500/10">
      <h3 className="text-xl font-semibold text-white text-center mb-4">Radar Capaian Lulusan (CPL)</h3>
      <Radar data={chartData} options={options} />
    </div>
  );
}
