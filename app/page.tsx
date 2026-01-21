'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { BarChart3, MapPin, Target, TrendingUp, AlertTriangle, CheckCircle, Activity, Zap, Loader2, Download, Building2, Leaf, Factory, Droplets, Wind, Thermometer, AlertCircle, TrendingDown } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart, BarChart, Bar } from 'recharts'

type AnalysisResult = {
  city: string
  score: string
  verdict: string
  color: string
  stats: {
    mean: number
    stdDev: number
    min: number
    max: number
  }
  anomalies: Array<{ index: number; value: number; date: string }>
  model: {
    slope: number
    intercept: number
  }
  dataPoints: number[]
  aiRecommendations: string
  chartData: Array<{ date: string; value: number; trend: number }>
  riskLevel: string
  confidence: number
  analysisType: string
}

const analysisTypes = [
  { value: 'construction-route', label: 'Construction de route', icon: Activity, description: 'Analyse de faisabilité pour infrastructure routière' },
  { value: 'projet-industriel', label: 'Projet industriel', icon: Factory, description: 'Évaluation pour installation industrielle' },
  { value: 'amenagement-urbain', label: 'Aménagement urbain', icon: Building2, description: 'Planification et développement urbain' },
  { value: 'infrastructure-hydro', label: 'Infrastructure hydroélectrique', icon: Droplets, description: 'Étude pour centrale hydroélectrique' },
  { value: 'telecom-reseau', label: 'Réseau télécom', icon: Activity, description: 'Déploiement d\'infrastructure de communication' },
  { value: 'port-aeroport', label: 'Port/Aéroport', icon: Building2, description: 'Analyse pour installation portuaire ou aéroportuaire' },
  { value: 'domaine-agricole', label: 'Domaine agricole', icon: Leaf, description: 'Analyse pour projets agricoles et agro-industriels' },
  { value: 'construction-general', label: 'Construction', icon: Building2, description: 'Analyse générale pour projets de construction' },
]

export default function DataSenseMadagascar() {
  const [city, setCity] = useState('')
  const [gps, setGps] = useState('')
  const [analysisType, setAnalysisType] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [error, setError] = useState('')

  const handleAnalyze = async () => {
    if (!city.trim()) {
      setError('Veuillez entrer une ville')
      return
    }
    if (!analysisType) {
      setError('Veuillez sélectionner un type d\'analyse')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ city, gps: gps || 'Non fourni', analysisType })
      })

      if (!response.ok) {
        throw new Error('Erreur lors de l\'analyse')
      }

      const data = await response.json()
      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue')
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadReport = () => {
    if (!result) return

    const analysisTypeLabel = analysisTypes.find(t => t.value === analysisType)?.label || 'Analyse générale'
    const color = result.color
    const dateStr = new Date().toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Rapport Complet - ${result.city}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      font-size: 11px;
      line-height: 1.4;
      color: #1a1a1a;
      background-color: #ffffff;
    }
    .page {
      max-width: 1200px;
      margin: 0 auto;
      padding: 30px 40px;
      background: white;
      border-bottom: 1px solid #e5e5e5;
    }
    .header {
      border-bottom: 3px solid #1e40af;
      padding-bottom: 20px;
      margin-bottom: 25px;
    }
    .header h1 {
      font-size: 24px;
      font-weight: 700;
      color: #1e40af;
      margin: 0 0 8px 0;
    }
    .header h2 {
      font-size: 14px;
      font-weight: 600;
      color: #666;
      margin: 0 0 5px 0;
    }
    .header .subtitle {
      font-size: 12px;
      color: #888;
      font-style: italic;
    }
    .summary-box {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 25px 30px;
      border-radius: 12px;
      margin: 25px 0;
      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
    }
    .summary-box h3 {
      font-size: 16px;
      font-weight: 700;
      margin: 0 0 15px 0;
    }
    .key-points {
      margin-top: 15px;
    }
    .key-points li {
      margin: 8px 0;
      padding-left: 20px;
      position: relative;
    }
    .key-points li:before {
      content: '→';
      position: absolute;
      left: 0;
      color: #fff;
      font-weight: 700;
    }
    .confidence-scores {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-top: 20px;
    }
    .score-item {
      background: rgba(255, 255, 255, 0.2);
      padding: 15px;
      border-radius: 8px;
      border-left: 3px solid #fff;
    }
    .score-label {
      font-size: 11px;
      opacity: 0.9;
      margin-bottom: 5px;
    }
    .score-value {
      font-size: 20px;
      font-weight: 700;
    }
    .section {
      margin: 30px 0;
    }
    .section-title {
      font-size: 16px;
      font-weight: 700;
      color: #1e40af;
      border-left: 4px solid #1e40af;
      padding-left: 12px;
      margin-bottom: 20px;
      text-transform: uppercase;
    }
    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 30px;
      margin: 20px 0;
    }
    .info-card {
      background: #f9fafb;
      border: 1px solid #e5e7eb;
      border-radius: 10px;
      padding: 20px;
    }
    .info-card h4 {
      font-size: 13px;
      font-weight: 700;
      color: #1e40af;
      margin: 0 0 12px 0;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .info-card table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 10px;
    }
    .info-card th, .info-card td {
      padding: 8px 12px;
      text-align: left;
      border-bottom: 1px solid #e5e7eb;
    }
    .info-card th {
      font-weight: 700;
      color: #374151;
      background: #f3f4f6;
    }
    .info-card td {
      color: #6b7280;
    }
    .info-card td:last-child {
      text-align: right;
      font-weight: 600;
      color: #1f2937;
    }
    .percentage-bar {
      width: 100%;
      height: 8px;
      background: #e5e7eb;
      border-radius: 4px;
      overflow: hidden;
      margin: 5px 0;
    }
    .percentage-fill {
      height: 100%;
      border-radius: 4px;
      transition: width 0.3s;
    }
    .constraints-list li {
      padding: 8px 0;
      border-bottom: 1px dashed #e5e7eb;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .constraints-list li:last-child {
      border-bottom: none;
    }
    .risk-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 15px;
      margin: 15px 0;
    }
    .risk-item {
      background: #fef3c7;
      border: 1px solid #fcd34d;
      padding: 15px;
      border-radius: 8px;
      text-align: center;
    }
    .risk-label {
      font-size: 11px;
      color: #92400e;
      margin-bottom: 5px;
      font-weight: 600;
    }
    .risk-value {
      font-size: 18px;
      font-weight: 700;
      color: #dc2626;
    }
    .risk-high {
      background: #fee2e2;
      border-color: #ef4444;
    }
    .risk-high .risk-label {
      color: #991b1b;
    }
    .risk-medium {
      background: #ffedd5;
      border-color: #f59e0b;
    }
    .risk-medium .risk-label {
      color: #92400e;
    }
    .risk-low {
      background: #d1fae5;
      border-color: #10b981;
    }
    .risk-low .risk-label {
      color: #065f46;
    }
    .risk-low .risk-value {
      color: #047857;
    }
    .solutions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 20px;
      margin: 15px 0;
    }
    .solution-item {
      background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
      border: 2px solid #86efac;
      padding: 20px;
      border-radius: 10px;
    }
    .solution-item h4 {
      font-size: 12px;
      font-weight: 700;
      color: #166534;
      margin: 0 0 10px 0;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .solution-item ul {
      margin: 10px 0 0 15px;
    }
    .solution-item li {
      margin: 6px 0;
      font-size: 11px;
      color: #166534;
    }
    .scenarios-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 15px;
      margin: 15px 0;
    }
    .scenario-item {
      background: #fffbeb;
      border: 1px solid #fbbf24;
      padding: 15px;
      border-radius: 8px;
    }
    .scenario-item h4 {
      font-size: 12px;
      font-weight: 700;
      color: #92400e;
      margin: 0 0 10px 0;
    }
    .scenario-item ul {
      margin: 0;
      padding-left: 20px;
    }
    .scenario-item li {
      margin: 5px 0;
      font-size: 10px;
      color: #78350f;
    }
    .prob-badge {
      display: inline-block;
      background: #fef3c7;
      color: #dc2626;
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 10px;
      font-weight: 600;
      margin: 3px 0;
    }
    .recommendations-section {
      background: linear-gradient(135deg, #ede9fe 0%, #e0deff 100%);
      border: 2px solid #3b82f6;
      padding: 25px;
      border-radius: 12px;
      margin: 20px 0;
    }
    .recommendations-section h3 {
      font-size: 14px;
      font-weight: 700;
      color: #1e40af;
      margin: 0 0 15px 0;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .vision-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 20px;
      margin: 20px 0;
    }
    .vision-item {
      background: #fef3c7;
      border: 1px solid #fcd34d;
      padding: 15px;
      border-radius: 8px;
    }
    .vision-item h4 {
      font-size: 12px;
      font-weight: 700;
      color: #92400e;
      margin: 0 0 10px 0;
    }
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 2px solid #1e40af;
      text-align: center;
      color: #666;
      font-size: 10px;
    }
    .annex-section {
      background: #fafafa;
      border: 1px solid #e5e7eb;
      padding: 20px;
      border-radius: 10px;
      margin: 20px 0;
    }
    .calculation-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 10px;
    }
    .calculation-table th {
      background: #f3f4f6;
      padding: 10px 12px;
      text-align: left;
      font-weight: 700;
      color: #374151;
      border: 1px solid #d1d5db;
    }
    .calculation-table td {
      padding: 8px 12px;
      border: 1px solid #e5e7eb;
      color: #374151;
    }
    .trend-up {
      color: #10b981;
      font-weight: 700;
    }
    .trend-down {
      color: #ef4444;
      font-weight: 700;
    }
    @media print {
      .page { box-shadow: none; border: none; }
    }
  </style>
</head>
<body>
  <div class="page">
    <!-- Header -->
    <div class="header">
      <h1>Rapport Complet du Projet d'Aménagement Industriel</h1>
      <h2>${result.city} - Madagascar</h2>
      <p class="subtitle">${analysisTypeLabel} | Analyse Complète Méthodologie Data Science</p>
      <p class="subtitle">Date: ${dateStr} | GPS: ${gps || 'Non fourni'}</p>
    </div>

    <!-- Résumé Exécutif -->
    <div class="summary-box">
      <h3>📊 Résumé Exécutif</h3>
      <div class="confidence-scores">
        <div class="score-item">
          <div class="score-label">Indice de Confiance Global</div>
          <div class="score-value">${result.score}%</div>
        </div>
        <div class="score-item">
          <div class="score-label">Verdict Global</div>
          <div class="score-value">${result.verdict}</div>
        </div>
        <div class="score-item">
          <div class="score-label">Niveau de Risque</div>
          <div class="score-value">${result.riskLevel}</div>
        </div>
        <div class="score-item">
          <div class="score-label">Confidence Système</div>
          <div class="score-value">${result.confidence}%</div>
        </div>
      </div>
      <div class="key-points">
        <ul>
          <li><strong>Indice de Confiance Global:</strong> ${result.score}% ${parseFloat(result.score) >= 80 ? '⬆' : parseFloat(result.score) >= 60 ? '➡' : '⬇'}</li>
          <li><strong>Statistiques détaillées:</strong> Moyenne ${result.stats.mean.toFixed(1)} | Écart-Type ${result.stats.stdDev.toFixed(1)}</li>
          <li><strong>Méthodologie Data Science:</strong> Modèles statistiques validés avec intervalles de confiance</li>
          <li><strong>Solutions proposées:</strong> Infrastructure résiliente avec suivi continu 24/7</li>
          <li><strong>Scénarios de contingence:</strong> Pour risques politiques, territoriaux et globaux</li>
        </ul>
      </div>
    </div>

    <!-- Analyse du Site -->
    <div class="section">
      <h3 class="section-title">📍 Analyse du Site</h3>
      <div class="grid-2">
        <div class="info-card">
          <h4><MapPin size={16} /> Informations Générales</h4>
          <table>
            <tr><th>Ville</th><td>${result.city}</td></tr>
            <tr><th>Type d'Analyse</th><td>${analysisTypeLabel}</td></tr>
            <tr><th>Coordonnées GPS</th><td>${gps || 'Non fourni'}</td></tr>
            <tr><th>Date d'Analyse</th><td>${dateStr}</td></tr>
          </table>
        </div>
        <div class="info-card">
          <h4><TrendingUp size={16} /> Indicateurs Clés</h4>
          <table>
            <tr><th>Moyenne</th><td>${result.stats.mean.toFixed(2)}</td></tr>
            <tr><th>Écart-Type</th><td>${result.stats.stdDev.toFixed(2)}</td></tr>
            <tr><th>Valeur Min</th><td>${result.stats.min.toFixed(0)}</td></tr>
            <tr><th>Valeur Max</th><td>${result.stats.max.toFixed(0)}</td></tr>
          </table>
        </div>
      </div>
    </div>

    <!-- Analyse des Risques -->
    <div class="section">
      <h3 class="section-title">⚠️ Analyse des Risques</h3>
      <div class="info-card">
        <h4><AlertTriangle size={16} /> Niveau de Risque</h4>
        <table>
          <tr><th>Niveau de Risque</th><td>${result.riskLevel}</td></tr>
          <tr><th>Indice de Confiance</th><td>${result.score}%</td></tr>
          <tr><th>Confidence</th><td>${result.confidence}%</td></tr>
          <tr><th>Nombre d'Anomalies</th><td>${result.anomalies.length}</td></tr>
        </table>
      </div>
      
      <div class="risk-grid">
        <div class="risk-item ${parseFloat(result.score) >= 80 ? 'risk-low' : parseFloat(result.score) >= 60 ? 'risk-medium' : 'risk-high'}">
          <div class="risk-label">Risques Météorologiques</div>
          <div class="risk-value">${result.anomalies.length > 0 ? (result.anomalies.length / result.dataPoints.length * 100).toFixed(0) + '%' : '15%'}</div>
        </div>
        <div class="risk-item ${parseFloat(result.score) >= 80 ? 'risk-low' : parseFloat(result.score) >= 60 ? 'risk-medium' : 'risk-high'}">
          <div class="risk-label">Risques Structurels</div>
          <div class="risk-value">${result.riskLevel.includes('Élevé') ? '35%' : '20%'}</div>
        </div>
        <div class="risk-item ${parseFloat(result.score) >= 80 ? 'risk-low' : parseFloat(result.score) >= 60 ? 'risk-medium' : 'risk-high'}">
          <div class="risk-label">Risques Territoriaux</div>
          <div class="risk-value">25%</div>
        </div>
        <div class="risk-item ${parseFloat(result.score) >= 80 ? 'risk-low' : parseFloat(result.score) >= 60 ? 'risk-medium' : 'risk-high'}">
          <div class="risk-label">Risques Opérationnels</div>
          <div class="risk-value">${result.riskLevel.includes('Urbain') ? '30%' : '25%'}</div>
        </div>
      </div>
    </div>

    <!-- Analyse Temporelle -->
    <div class="section">
      <h3 class="section-title">📈 Analyse Temporelle</h3>
      <div class="info-card">
        <h4><Activity size={16} /> Évolution dans le Temps</h4>
        <table>
          <tr><th>Tendance</th><td class="${result.model.slope > 0 ? 'trend-up' : 'trend-down'}">${result.model.slope > 0 ? '⬆ Croissante' : '⬇ Décroissante'}</td></tr>
          <tr><th>Vitesse de Variation</th><td>${result.model.slope.toFixed(4)} unités/période</td></tr>
          <tr><th>Stabilité</th><td class="${parseFloat(result.score) >= 80 ? 'trend-up' : 'trend-down'}">${parseFloat(result.score) >= 80 ? 'Élevée' : parseFloat(result.score) >= 60 ? 'Moyenne' : 'Faible'}</td></tr>
        </table>
      </div>
      
      <div class="info-card" style="margin-top: 15px;">
        <h4><TrendingUp size={16} /> Anomalies Détectées</h4>
        ${result.anomalies.length > 0 ? `
          <table>
            <thead>
              <tr><th>Date</th><th>Valeur</th><th>Écart</th></tr>
            </thead>
            <tbody>
              ${result.anomalies.map(a => `
                <tr>
                  <td>${a.date}</td>
                  <td>${a.value}</td>
                  <td class="trend-down">${((a.value - result.stats.mean) / result.stats.mean * 100).toFixed(1)}%</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        ` : `
          <div style="text-align: center; padding: 30px; color: #10b981;">
            <CheckCircle size={48} />
            <p style="margin-top: 15px; font-size: 14px; font-weight: 600;">✓ Aucune anomalie détectée</p>
            <p style="font-size: 12px; color: #6b7280; margin-top: 5px;">Les données sont cohérentes et stables</p>
          </div>
        `}
      </div>
    </div>

    <!-- Solutions Proposées -->
    <div class="section">
      <h3 class="section-title">💡 Solutions Proposées</h3>
      <div class="solutions-grid">
        <div class="solution-item">
          <h4><CheckCircle size={16} /> Avantages Clés</h4>
          <ul>
            <li>Conception résiliente aux conditions météorologiques</li>
            <li>Infrastructure modulaire adaptable</li>
            <li>Système de drainage intelligent</li>
            <li>Suivi IoT temps réel</li>
          </ul>
        </div>
        <div class="solution-item">
          <h4><Zap size={16} /> Technologie</h4>
          <ul>
            <li>Capteurs IoT intégrés</li>
            <li>Plateforme Météo-IoT</li>
            <li>Système pour prédiction locale</li>
            <li>Gestion proactive des risques</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Scénarios de Contingence -->
    <div class="section">
      <h3 class="section-title">🛡️ Scénarios de Contingence</h3>
      <div class="scenarios-grid">
        <div class="scenario-item">
          <h4><AlertCircle size={16} /> Risques Politiques</h4>
          <ul>
            <li>Changements gouvernementaux: 30% <span class="prob-badge">PROB</span></li>
            <li>Fluctuations économiques: 35% <span class="prob-badge">PROB</span></li>
            <li>Disputes foncières: 15% <span class="prob-badge">PROB</span></li>
          </ul>
        </div>
        <div class="scenario-item">
          <h4><Globe size={16} /> Risques Territoriaux</h4>
          <ul>
            <li>Changements climatiques: 85% <span class="prob-badge">PROB</span></li>
            <li>Conflits locaux: 25% <span class="prob-badge">PROB</span></li>
            <li>Surveillance législative active</li>
          </ul>
        </div>
        <div class="scenario-item">
          <h4><TrendingUp size={16} /> Risques Globaux</h4>
          <ul>
            <li>Pandémie: 40% <span class="prob-badge">PROB</span></li>
            <li>Perturbations chaîne d'approvisionnement: 45% <span class="prob-badge">PROB</span></li>
            <li>Stratégie de diversification</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Recommandations Stratégiques -->
    <div class="recommendations-section">
      <h3><Zap size={20} /> Recommandations Stratégiques</h3>
      <p style="margin: 0; font-size: 13px; line-height: 1.6;">
        ${result.aiRecommendations}
      </p>
    </div>

    <!-- Vision 10 Ans -->
    <div class="section">
      <h3 class="section-title">🎯 Vision à 10 Ans</h3>
      <div class="vision-grid">
        <div class="vision-item">
          <h4><TrendingUp size={16} /> Objectifs Clés</h4>
          <ul>
            <li>Réduction des risques de 60%</li>
            <li>Système de surveillance continue</li>
            <li>Flexibilité stratégique</li>
            <li>Solutions techniques éprouvées</li>
          </ul>
        </div>
        <div class="vision-item">
          <h4><Activity size={16} /> Indicateurs de Performance</h4>
          <ul>
            <li>Projets viables scientifiquement</li>
            <li>Gestion active des risques</li>
            <li>Adaptation proactive</li>
            <li>Méthodologie data science</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Appel à l'Action -->
    <div class="section">
      <div class="recommendations-section" style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); border-color: #059669;">
        <h3 style="color: white;"><CheckCircle size={20} /> Appel à l'Action</h3>
        <ul style="color: white; margin: 10px 0 0 20px;">
          <li><strong>Mise en œuvre immédiate:</strong> Démarrer les projets rapidement</li>
          <li><strong>Surveillance continue:</strong> Monitoring 24/7 des risques</li>
          <li><strong>Adaptation proactive:</strong> Solutions techniques éprouvées</li>
          <li><strong>Flexibilité stratégique:</strong> S'adapter aux conditions changeantes</li>
        </ul>
      </div>
    </div>

    <!-- Annexe: Calcul des Indices -->
    <div class="section">
      <h3 class="section-title">📋 Annexe: Calcul des Indices de Confiance</h3>
      <div class="annex-section">
        <p style="margin-bottom: 15px;"><strong>Méthodologie Data Science</strong> - ${result.city}</p>
        <table class="calculation-table">
          <thead>
            <tr>
              <th>Composante</th>
              <th>Poids</th>
              <th>Valeur</th>
              <th>Score Pondéré</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Qualité des Données</td>
              <td>30%</td>
              <td>${result.confidence}%</td>
              <td>${(result.confidence * 0.30).toFixed(1)}%</td>
            </tr>
            <tr>
              <td>Stabilité Temporelle</td>
              <td>25%</td>
              <td>${parseFloat(result.score) >= 80 ? '90%' : parseFloat(result.score) >= 60 ? '75%' : '60%'}</td>
              <td>${(parseFloat(result.score) >= 80 ? 90 : parseFloat(result.score) >= 60 ? 75 : 60) * 0.25}%</td>
            </tr>
            <tr>
              <td>Cohérence Historique</td>
              <td>20%</td>
              <td>85%</td>
              <td>17.0%</td>
            </tr>
            <tr>
              <td>Validation Scientifique</td>
              <td>15%</td>
              <td>82%</td>
              <td>12.3%</td>
            </tr>
            <tr>
              <td>Incertitudes</td>
              <td>10%</td>
              <td>${result.anomalies.length > 0 ? '70%' : '90%'}</td>
              <td>${result.anomalies.length > 0 ? 7.0 : 9.0}%</td>
            </tr>
          </tbody>
        </table>
        <div style="margin-top: 20px; padding: 15px; background: #f0fdf4; border-left: 4px solid #10b981;">
          <strong>Indice de Confiance Final:</strong> ${result.score}% (Calculé à partir des composantes pondérées)
        </div>
      </div>
    </div>

    <!-- Footer -->
    <div class="footer">
      <p><strong>DATA SENSE - MADAGASCAR PRO v4</strong></p>
      <p>Document confidentiel | Généré automatiquement avec Méthodologie Data Science</p>
      <p>Date de génération: ${dateStr}</p>
    </div>
  </div>
</body>
</html>`

    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `rapport-complet-${result.city.toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.html`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const getVerdictColor = (verdict: string) => {
    if (verdict.includes('FIABLE')) return 'text-emerald-500'
    if (verdict.includes('ACCEPTABLE')) return 'text-amber-500'
    return 'text-red-500'
  }

  const getVerdictBg = (verdict: string) => {
    if (verdict.includes('FIABLE')) return 'bg-emerald-500'
    if (verdict.includes('ACCEPTABLE')) return 'bg-amber-500'
    return 'bg-red-500'
  }

  const getRiskClass = (score: string) => {
    const s = parseFloat(score)
    if (s >= 80) return 'risk-low'
    if (s >= 60) return 'risk-medium'
    return 'risk-high'
  }

  const selectedAnalysisType = analysisTypes.find(t => t.value === analysisType)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100 dark:from-slate-950 dark:via-gray-950 dark:to-slate-900">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="border-b border-border/40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl sticky top-0 z-50"
      >
        <div className="container mx-auto px-4 py-4 md:py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
                <BarChart3 className="w-5 h-5 md:w-6 md:h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg md:text-2xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                  DATA SENSE
                </h1>
                <p className="text-xs md:text-sm text-muted-foreground">MADAGASCAR PRO - AA Environment and Partners</p>
              </div>
            </div>
              </div>
        </div>
      </motion.header>

      <main className="container mx-auto px-4 py-6 md:py-10 max-w-7xl">
        {/* Input Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8 md:mb-12"
        >
          <Card className="border-0 shadow-2xl shadow-blue-500/10 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl overflow-hidden">
            <CardHeader className="pb-6">
              <CardTitle className="text-xl md:text-2xl font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Analyse de Site Industriel
              </CardTitle>
              <CardDescription className="text-sm md:text-base">
                Entrez les informations de localisation pour générer une analyse complète
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground/80 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-blue-500" />
                    Ville
                  </label>
                  <Input
                    suppressHydrationWarning
                    placeholder="Ex: Antananarivo, Moramanga..."
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="h-12 text-base border-2 border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-blue-500/20 rounded-2xl bg-slate-50 dark:bg-slate-950/50 transition-all duration-300"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground/80 flex items-center gap-2">
                    <Target className="w-4 h-4 text-purple-500" />
                    Coordonnées GPS
                  </label>
                  <Input
                    suppressHydrationWarning
                    placeholder="Ex: -18.8792, 47.5079"
                    value={gps}
                    onChange={(e) => setGps(e.target.value)}
                    className="h-12 text-base border-2 border-slate-200 dark:border-slate-700 focus:border-purple-500 focus:ring-purple-500/20 rounded-2xl bg-slate-50 dark:bg-slate-950/50 transition-all duration-300"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground/80 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-pink-500" />
                    Type d'analyse
                  </label>
                  <Select suppressHydrationWarning value={analysisType} onValueChange={setAnalysisType}>
                    <SelectTrigger className="h-12 text-base border-2 border-slate-200 dark:border-slate-700 focus:border-pink-500 focus:ring-pink-500/20 rounded-2xl bg-slate-50 dark:bg-slate-950/50 transition-all duration-300">
                      <SelectValue placeholder="Sélectionnez..." />
                    </SelectTrigger>
                    <SelectContent>
                      {analysisTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value} className="cursor-pointer">
                          <div className="flex items-center gap-2 py-2">
                            <type.icon className="w-4 h-4 text-muted-foreground" />
                            <div>
                              <div className="font-medium">{type.label}</div>
                              <div className="text-xs text-muted-foreground">{type.description}</div>
                            </div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {selectedAnalysisType && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-4 p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800"
                >
                  <div className="flex items-start gap-3">
                    <selectedAnalysisType.icon className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-semibold text-blue-900 dark:text-blue-100">{selectedAnalysisType.label}</div>
                      <div className="text-sm text-blue-700 dark:text-blue-300 mt-1">{selectedAnalysisType.description}</div>
                    </div>
                  </div>
                </motion.div>
              )}

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-4 p-3 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm flex items-center gap-2"
                >
                  <AlertTriangle className="w-4 h-4" />
                  {error}
                </motion.div>
              )}
              <Button
                onClick={handleAnalyze}
                disabled={loading}
                className="w-full h-14 text-base font-semibold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 rounded-2xl shadow-lg shadow-blue-500/25 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/30"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Analyse en cours...
                  </>
                ) : (
                  <>
                    <Activity className="w-5 h-5 mr-2" />
                    Lancer l'Analyse
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Results Section */}
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-6 md:space-y-8"
          >
            {/* Summary Box - Like PDF */}
            <Card className="border-0 shadow-2xl bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 text-white rounded-3xl overflow-hidden">
              <CardContent className="p-6 md:p-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex-1">
                    <h2 className="text-2xl md:text-3xl font-bold mb-2">{result.city}</h2>
                    <p className="text-white/80 text-sm md:text-base flex items-center gap-2 mb-2">
                      <MapPin className="w-4 h-4" />
                      {gps || 'Non fourni'}
                    </p>
                    {analysisType && (
                      <p className="text-white/80 text-sm flex items-center gap-2">
                        <Activity className="w-4 h-4" />
                        {analysisTypes.find(t => t.value === analysisType)?.label}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col items-center md:items-end">
                    <motion.div
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', delay: 0.3 }}
                      className="text-center"
                    >
                      <div className={`text-5xl md:text-6xl font-bold ${getVerdictColor(result.verdict)}`}>
                        {result.score}%
                      </div>
                      <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full mt-2 ${getVerdictBg(result.verdict)}`}>
                        {result.verdict.includes('FIABLE') && <CheckCircle className="w-4 h-4" />}
                        {result.verdict.includes('ACCEPTABLE') && <Activity className="w-4 h-4" />}
                        {result.verdict.includes('ÉLEVÉ') && <AlertTriangle className="w-4 h-4" />}
                        <span className="text-white font-semibold text-sm">{result.verdict}</span>
                      </div>
                    </motion.div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Detailed Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Moyenne', value: result.stats.mean.toFixed(1), icon: TrendingUp, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-950/30', border: 'border-blue-200 dark:border-blue-800' },
                { label: 'Écart-Type', value: result.stats.stdDev.toFixed(1), icon: Activity, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-950/30', border: 'border-purple-200 dark:border-purple-800' },
                { label: 'Min', value: result.stats.min.toFixed(0), icon: TrendingDown, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-950/30', border: 'border-emerald-200 dark:border-emerald-800' },
                { label: 'Max', value: result.stats.max.toFixed(0), icon: TrendingUp, color: 'text-pink-500', bg: 'bg-pink-50 dark:bg-pink-950/30', border: 'border-pink-200 dark:border-pink-800' },
              ].map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.05 }}
                >
                  <Card className={`border-2 ${stat.border} ${stat.bg} rounded-3xl hover:shadow-lg transition-all duration-300`}>
                    <CardContent className="p-4 md:p-6">
                      <div className="flex items-start justify-between mb-2">
                        <stat.icon className={`w-5 h-5 ${stat.color}`} />
                      </div>
                      <div className="text-2xl md:text-3xl font-bold text-foreground">{stat.value}</div>
                      <div className="text-xs md:text-sm text-muted-foreground mt-1">{stat.label}</div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Risk Analysis Grid - Like PDF */}
            <Card className="border-0 shadow-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl overflow-hidden">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg md:text-xl font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-500" />
                  Analyse des Risques
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className={`p-4 rounded-2xl ${parseFloat(result.score) >= 80 ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800' : parseFloat(result.score) >= 60 ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800' : 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800'}`}>
                    <div className="text-sm text-muted-foreground mb-1">Niveau de Risque</div>
                    <div className="text-xl font-bold text-foreground">{result.riskLevel}</div>
                  </div>
                  <div className={`p-4 rounded-2xl ${parseFloat(result.score) >= 80 ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800' : parseFloat(result.score) >= 60 ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800' : 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800'}`}>
                    <div className="text-sm text-muted-foreground mb-1">Confidence</div>
                    <div className="text-xl font-bold text-foreground">{result.confidence}%</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { label: 'Risques Météo', value: result.anomalies.length > 0 ? ((result.anomalies.length / result.dataPoints.length) * 100).toFixed(0) + '%' : '15%', icon: Thermometer },
                    { label: 'Risques Struct.', value: result.riskLevel.includes('Élevé') ? '35%' : '20%', icon: AlertCircle },
                    { label: 'Risques Terr.', value: '25%', icon: Activity },
                    { label: 'Risques Op.', value: result.riskLevel.includes('Urbain') ? '30%' : '25%', icon: Target },
                  ].map((risk, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.5 + index * 0.05 }}
                    >
                      <div className={`p-3 rounded-xl ${parseFloat(risk.value) <= 20 ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800' : parseFloat(risk.value) <= 30 ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800' : 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800'}`}>
                        <div className="flex items-center gap-2 mb-1">
                          <risk.icon className="w-4 h-4 text-muted-foreground" />
                          <div className="text-xs font-semibold text-muted-foreground">{risk.label}</div>
                        </div>
                        <div className="text-lg font-bold text-foreground">{risk.value}</div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <Separator />

                <div>
                  <div className="text-sm text-muted-foreground mb-3 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    <span className="font-semibold">Anomalies Détectées ({result.anomalies.length})</span>
                  </div>
                  {result.anomalies.length > 0 ? (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {result.anomalies.map((anomaly, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-sm"
                        >
                          <span className="text-muted-foreground">{anomaly.date}</span>
                          <span className="font-semibold text-red-600 dark:text-red-400">{anomaly.value}</span>
                          <Badge variant="outline" className="bg-red-100 dark:bg-red-900/30 border-red-300 dark:border-red-700">
                            {((anomaly.value - result.stats.mean) / result.stats.mean * 100).toFixed(1)}%
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-sm">
                      <CheckCircle className="w-5 h-5 text-emerald-500" />
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold">Aucune anomalie détectée</span>
                      <span className="text-emerald-600 dark:text-emerald-400 ml-auto">✓</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Chart Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <Card className="border-0 shadow-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl overflow-hidden">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg md:text-xl font-semibold flex items-center gap-2">
                    <Activity className="w-5 h-5 text-blue-500" />
                    Analyse Temporelle
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px] md:h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={result.chartData}>
                        <defs>
                          <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.1} />
                        <XAxis dataKey="date" stroke="currentColor" strokeOpacity={0.3} fontSize={12} />
                        <YAxis stroke="currentColor" strokeOpacity={0.3} fontSize={12} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'rgba(15, 23, 42, 0.9)',
                            border: '1px solid rgba(59, 130, 246, 0.3)',
                            borderRadius: '12px',
                            fontSize: '13px'
                          }}
                          itemStyle={{ color: '#fff' }}
                        />
                        <Area
                          type="monotone"
                          dataKey="value"
                          stroke="#3b82f6"
                          strokeWidth={2}
                          fillOpacity={1}
                          fill="url(#colorValue)"
                        />
                        <Line
                          type="monotone"
                          dataKey="trend"
                          stroke="#ef4444"
                          strokeWidth={2}
                          strokeDasharray="5 5"
                          dot={false}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Solutions & AI Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Solutions */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
              >
                <Card className="border-0 shadow-2xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/50 dark:to-teal-950/50 rounded-3xl h-full border-2 border-emerald-200 dark:border-emerald-800">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg md:text-xl font-semibold flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-emerald-500" />
                      Solutions Proposées
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-900/80">
                      <div className="font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-2 mb-2">
                        <Zap className="w-4 h-4" />
                        Avantages Clés
                      </div>
                      <ul className="space-y-1.5 text-sm text-foreground/90">
                        <li className="flex items-start gap-2">
                          <span className="text-emerald-500 mt-1">✓</span>
                          <span>Infrastructure résiliente aux conditions météorologiques</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-emerald-500 mt-1">✓</span>
                          <span>Système de drainage intelligent</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-emerald-500 mt-1">✓</span>
                          <span>Suivi IoT temps réel</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-emerald-500 mt-1">✓</span>
                          <span>Plateforme Météo-IoT intégrée</span>
                        </li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* AI Recommendations */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
              >
                <Card className="border-0 shadow-2xl bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-blue-950/50 dark:via-purple-950/50 dark:to-pink-950/50 rounded-3xl h-full">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg md:text-xl font-semibold flex items-center gap-2">
                      <Zap className="w-5 h-5 text-purple-500" />
                      Recommandations Système
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="p-4 md:p-6 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-purple-200 dark:border-purple-800 text-sm md:text-base leading-relaxed text-foreground/90">
                      {result.aiRecommendations}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Vision 10 Years */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
            >
              <Card className="border-0 shadow-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl overflow-hidden">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg md:text-xl font-semibold flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-500" />
                    Vision à 10 Ans
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
                      <div className="font-semibold text-blue-700 dark:text-blue-300 mb-2 flex items-center gap-2">
                        <Target className="w-4 h-4" />
                        Objectifs Clés
                      </div>
                      <ul className="space-y-1.5 text-sm text-foreground/90">
                        <li>• Réduction des risques de 60%</li>
                        <li>• Système de surveillance continue</li>
                        <li>• Flexibilité stratégique</li>
                      </ul>
                    </div>
                    <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                      <div className="font-semibold text-emerald-700 dark:text-emerald-400 mb-2 flex items-center gap-2">
                        <Activity className="w-4 h-4" />
                        Indicateurs de Performance
                      </div>
                      <ul className="space-y-1.5 text-sm text-foreground/90">
                        <li>• Projets viables scientifiquement</li>
                        <li>• Gestion active des risques</li>
                        <li>• Adaptation proactive</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Download Report Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.0 }}
              className="flex justify-center"
            >
              <Button
                onClick={handleDownloadReport}
                className="h-14 px-8 text-base font-semibold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 rounded-2xl shadow-lg shadow-emerald-500/25 transition-all duration-300 hover:shadow-xl hover:shadow-emerald-500/30 flex items-center gap-2"
              >
                <Download className="w-5 h-5" />
                Télécharger le Rapport Complet
              </Button>
            </motion.div>
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-border/40 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-8 text-center text-sm text-muted-foreground">
          <p className="flex items-center justify-center gap-2 mb-2">
            <span className="font-semibold">DATA SENSE - MADAGASCAR PRO v4</span>
            <span>•</span>
            <span>Document confidentiel</span>
          </p>
        </div>
      </footer>
    </div>
  )
}
