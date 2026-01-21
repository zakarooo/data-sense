import { NextRequest, NextResponse } from 'next/server'

// Type definitions
type CityContext = {
  name: string
  riskLevel: string
  baseTemp: number
  confidence?: number
}

type DataPoint = {
  date: string
  value: number
}

type Stats = {
  n: number
  mean: number
  stdDev: number
  min: number
  max: number
}

type Model = {
  slope: number
  intercept: number
}

type Anomaly = {
  index: number
  value: number
  date: string
}

// --- NŒUD 2 : SIMULATION BASE DE DONNÉES ---
function lookupCityData(city: string, gps: string) {
  const inputCity = city.toLowerCase()

  let dataPoints: number[] = []
  let cityContext: CityContext = {
    name: inputCity.charAt(0).toUpperCase() + inputCity.slice(1),
    riskLevel: 'Moyen',
    baseTemp: 25
  }

  // Logique Mock Data selon la ville
  if (inputCity.includes('moramanga')) {
    cityContext = {
      name: 'Moramanga',
      riskLevel: 'Élevé (Pluies/Glissements)',
      baseTemp: 22,
      confidence: 78
    }
    dataPoints = [100, 105, 102, 108, 110, 115, 112, 118, 180, 125, 122, 120, 118, 116, 114, 112, 110, 115, 118, 122, 125, 128, 130, 132, 135, 140, 138, 142, 145, 148]
  } else if (inputCity.includes('diego') || inputCity.includes('suarez')) {
    cityContext = {
      name: 'Diego Suarez',
      riskLevel: 'Côtier (Érosion/Vagues)',
      baseTemp: 29,
      confidence: 79
    }
    dataPoints = [120, 122, 125, 128, 130, 132, 135, 138, 140, 142, 145, 148, 150, 152, 155, 158, 160, 162, 165, 168, 170, 172, 175, 178, 180, 182, 185, 188, 190, 192]
  } else if (inputCity.includes('tana') || inputCity.includes('ananarivo')) {
    cityContext = {
      name: 'Antananarivo',
      riskLevel: 'Urbain',
      baseTemp: 20,
      confidence: 88
    }
    dataPoints = [90, 92, 95, 98, 100, 102, 105, 108, 110, 112, 115, 118, 120, 122, 125, 128, 130, 132, 135, 138, 140, 142, 145, 148, 150, 152, 155, 158, 160, 162]
  } else {
    // Données génériques aléatoires
    dataPoints = Array.from({ length: 30 }, () => Math.floor(Math.random() * 50) + 100)
    cityContext.confidence = 70
  }

  const outputData: DataPoint[] = dataPoints.map((val, i) => ({
    date: `2023-10-${(i + 1).toString().padStart(2, '0')}`,
    value: val
  }))

  return {
    cityInfo: cityContext,
    gps: gps || 'Non fourni',
    data: outputData
  }
}

// --- NŒUD 3 : COMPUTE ENGINE ---
function computeEngine(data: DataPoint[]) {
  const values = data.map(i => i.value)
  const n = values.length

  // Stats de base
  const sum = values.reduce((a, b) => a + b, 0)
  const mean = sum / n
  const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / n
  const stdDev = Math.sqrt(variance)

  // Régression linéaire (Tendance)
  let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0
  for (let i = 0; i < n; i++) {
    sumX += i
    sumY += values[i]
    sumXY += (i * values[i])
    sumXX += (i * i)
  }

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX)
  const intercept = (sumY - slope * sumX) / n

  return {
    stats: { n, mean, stdDev, min: Math.min(...values), max: Math.max(...values) },
    model: { slope, intercept },
    dataPoints: values,
    rawItems: data
  }
}

// --- NŒUD 4 : RISK DETECTOR ---
function detectRisk(computedData: ReturnType<typeof computeEngine>) {
  const stats = computedData.stats
  const model = computedData.model
  const values = computedData.dataPoints
  const rawItems = computedData.rawItems

  // Calcul IQR pour anomalies
  const sorted = [...values].sort((a, b) => a - b)
  const q1 = sorted[Math.floor(sorted.length * 0.25)]
  const q3 = sorted[Math.floor(sorted.length * 0.75)]
  const iqr = q3 - q1
  const lowerBound = q1 - 1.5 * iqr
  const upperBound = q3 + 1.5 * iqr

  const anomalies: Anomaly[] = []
  values.forEach((v, i) => {
    if (v < lowerBound || v > upperBound) {
      anomalies.push({ index: i, value: v, date: rawItems[i].date })
    }
  })

  // Calcul Score ZAK
  const cv = stats.stdDev / stats.mean
  const s1 = Math.max(0, 100 - (cv * 400)) // Stabilité
  const s3 = Math.max(0, 100 - ((anomalies.length / values.length) * 1000)) // Propreté
  const zakIndex = (s1 * 0.6) + (s3 * 0.4)

  let verdict = 'RISQUE ÉLEVÉ'
  let color = '#ef4444'
  if (zakIndex >= 80) {
    verdict = 'FIABLE'
    color = '#10b981'
  } else if (zakIndex >= 60) {
    verdict = 'ACCEPTABLE'
    color = '#f59e0b'
  }

  return {
    zakIndex: zakIndex.toFixed(1),
    verdict,
    color,
    anomalies,
    stats,
    model
  }
}

// --- NŒUD 5 : AI INSIGHT GENERATOR ---
async function generateAIInsights(
  cityName: string,
  zakIndex: string,
  verdict: string,
  riskLevel: string,
  anomaliesCount: number,
  analysisType?: string
): Promise<string> {
  try {
    // Import z-ai-web-dev-sdk dynamically
    const ZAI = (await import('z-ai-web-dev-sdk')).default

    const zai = await ZAI.create()

    const analysisContext = analysisType ? ` (Type: ${analysisType})` : ''

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'Tu es un expert en Data Science et gestion des risques pour des projets industriels à Madagascar. Ton rôle est d\'analyser des métriques techniques et de proposer des recommandations stratégiques professionnelles en 3 phrases maximum.'
        },
        {
          role: 'user',
          content: `Contexte : Projet à ${cityName}${analysisContext}.

Données :
- Indice de Confiance : ${zakIndex}%
- Verdict : ${verdict}
- Risque : ${riskLevel}
- Anomalies : ${anomaliesCount}

Tâche : Rédige des recommandations stratégiques.`
        }
      ],
      thinking: { type: 'disabled' }
    })

    return completion.choices[0]?.message?.content || 'Impossible de générer les recommandations IA.'
  } catch (error) {
    console.error('Erreur AI Insight:', error)
    return 'Recommandations non disponibles - Vérifiez la connexion API.'
  }
}

// --- NŌEUD 6 : BUILD CHART DATA ---
function buildChartData(rawItems: DataPoint[], model: Model) {
  return rawItems.map((item, i) => ({
    date: item.date,
    value: item.value,
    trend: model.intercept + model.slope * i
  }))
}

// --- NŌEUD 8 : SAVE TO DATABASE (Mock) ---
function saveToDatabase(data: any) {
  const logEntry = {
    timestamp: new Date().toISOString(),
    city: data.city,
    score: data.score,
    verdict: data.verdict,
    reportGenerated: true,
    status: 'SAVED_IN_DB'
  }
  console.log('[DB SAVE] Rapport sauvegardé pour :', data.city)
  return logEntry
}

// --- MAIN API HANDLER ---
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { city, gps, analysisType } = body

    if (!city) {
      return NextResponse.json(
        { error: 'Le paramètre "city" est requis' },
        { status: 400 }
      )
    }

    // Nœud 2: BDD Lookup
    const cityData = lookupCityData(city, gps)

    // Nœud 3: Compute Engine
    const computedData = computeEngine(cityData.data)

    // Nœud 4: Risk Detector
    const riskData = detectRisk(computedData)

    // Nœud 6: Build Chart Data
    const chartData = buildChartData(computedData.rawItems, computedData.model)

    // Nœud 5: AI Insight Generator
    const aiRecommendations = await generateAIInsights(
      cityData.cityInfo.name,
      riskData.zakIndex,
      riskData.verdict,
      cityData.cityInfo.riskLevel,
      riskData.anomalies.length,
      analysisType
    )

    // Prepare final response
    const result = {
      city: cityData.cityInfo.name,
      score: riskData.zakIndex,
      verdict: riskData.verdict,
      color: riskData.color,
      stats: riskData.stats,
      anomalies: riskData.anomalies,
      model: riskData.model,
      dataPoints: riskData.stats.n > 0 ? computedData.dataPoints : [],
      aiRecommendations,
      chartData,
      riskLevel: cityData.cityInfo.riskLevel,
      confidence: cityData.cityInfo.confidence || 75,
      analysisType: analysisType || ''
    }

    // Nœud 8: Save to Database (Mock)
    saveToDatabase(result)

    return NextResponse.json(result)
  } catch (error) {
    console.error('Erreur API:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue lors du traitement' },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'DATA SENSE - MADAGASCAR PRO API',
    version: '4.0.0',
    endpoints: {
      'POST /api/analyze': 'Analyse de données industrielles avec IA'
    }
  })
}
