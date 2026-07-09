import { 
  Sun, 
  CloudSun, 
  Cloud, 
  CloudFog, 
  CloudDrizzle, 
  CloudRain, 
  Snowflake, 
  CloudLightning,
  AlertTriangle,
  Info
} from 'lucide-react';
import { CurrentWeather, DailyWeather, WeatherAlert, ActivityScore } from '../types';

export function getWeatherInfo(code: number): {
  label: string;
  icon: any;
  colorClass: string;
  bgClass: string;
} {
  switch (code) {
    case 0:
      return { 
        label: 'Clear Sky', 
        icon: Sun, 
        colorClass: 'text-amber-500', 
        bgClass: 'bg-amber-50' 
      };
    case 1:
      return { 
        label: 'Mainly Clear', 
        icon: CloudSun, 
        colorClass: 'text-sky-500', 
        bgClass: 'bg-sky-50' 
      };
    case 2:
      return { 
        label: 'Partly Cloudy', 
        icon: CloudSun, 
        colorClass: 'text-slate-400', 
        bgClass: 'bg-slate-50' 
      };
    case 3:
      return { 
        label: 'Overcast', 
        icon: Cloud, 
        colorClass: 'text-slate-500', 
        bgClass: 'bg-slate-100' 
      };
    case 45:
    case 48:
      return { 
        label: 'Foggy', 
        icon: CloudFog, 
        colorClass: 'text-zinc-400', 
        bgClass: 'bg-zinc-50' 
      };
    case 51:
    case 53:
    case 55:
    case 56:
    case 57:
      return { 
        label: 'Drizzle', 
        icon: CloudDrizzle, 
        colorClass: 'text-blue-400', 
        bgClass: 'bg-blue-50/50' 
      };
    case 61:
    case 63:
    case 65:
    case 66:
    case 67:
    case 80:
    case 81:
    case 82:
      return { 
        label: 'Rainy', 
        icon: CloudRain, 
        colorClass: 'text-blue-600', 
        bgClass: 'bg-blue-50' 
      };
    case 71:
    case 73:
    case 75:
    case 77:
    case 85:
    case 86:
      return { 
        label: 'Snowy', 
        icon: Snowflake, 
        colorClass: 'text-indigo-400', 
        bgClass: 'bg-indigo-50' 
      };
    case 95:
    case 96:
    case 99:
      return { 
        label: 'Thunderstorm', 
        icon: CloudLightning, 
        colorClass: 'text-purple-600', 
        bgClass: 'bg-purple-50' 
      };
    default:
      return { 
        label: 'Cloudy', 
        icon: Cloud, 
        colorClass: 'text-slate-400', 
        bgClass: 'bg-slate-50' 
      };
  }
}

export function getSmartAlerts(current: CurrentWeather, todayDaily?: DailyWeather): WeatherAlert[] {
  const alerts: WeatherAlert[] = [];

  // Wind alerts
  if (current.windSpeed >= 40) {
    alerts.push({
      id: 'wind_high',
      type: 'wind',
      severity: 'high',
      title: 'High Wind Warning',
      message: `Sustained winds are extremely high at ${current.windSpeed} km/h. Secure loose outdoor objects and exercise extreme caution if driving.`
    });
  } else if (current.windSpeed >= 25) {
    alerts.push({
      id: 'wind_med',
      type: 'wind',
      severity: 'medium',
      title: 'Breezy Conditions',
      message: `Moderate winds at ${current.windSpeed} km/h. Avoid activities sensitive to wind.`
    });
  }

  // Temperature alerts
  if (current.temperature >= 35) {
    alerts.push({
      id: 'temp_extreme_high',
      type: 'temp',
      severity: 'high',
      title: 'Extreme Heat Advisory',
      message: `Temperatures have reached a scorching ${current.temperature}°C. Stay hydrated, wear light clothing, and limit direct outdoor exposure during peak hours.`
    });
  } else if (current.temperature >= 30) {
    alerts.push({
      id: 'temp_high',
      type: 'temp',
      severity: 'medium',
      title: 'High Temperature Warning',
      message: `Warm weather alert (${current.temperature}°C). Ensure you drink water and stay in shaded areas when outdoors.`
    });
  } else if (current.temperature <= 0) {
    alerts.push({
      id: 'temp_extreme_low',
      type: 'temp',
      severity: 'high',
      title: 'Hard Freeze Warning',
      message: `Freezing temperatures at ${current.temperature}°C. Protect sensitive outdoor plants, keep pipes insulated, and dress in heavy layers.`
    });
  } else if (current.temperature <= 5) {
    alerts.push({
      id: 'temp_low',
      type: 'temp',
      severity: 'medium',
      title: 'Cold Weather Alert',
      message: `Chilly conditions at ${current.temperature}°C. Be prepared with warm apparel before heading out.`
    });
  }

  // Precipitation/Storm alerts
  if (current.precipitation > 10 || (todayDaily && todayDaily.precipitationSum > 15)) {
    const amount = current.precipitation || (todayDaily ? todayDaily.precipitationSum : 0);
    alerts.push({
      id: 'precip_heavy',
      type: 'precip',
      severity: 'high',
      title: 'Heavy Rainfall Advisory',
      message: `Significant rainfall detected (${amount} mm). Be cautious of localized water pooling, slippery road conditions, and low visibility.`
    });
  }

  // If no critical alerts, add a standard informational message
  if (alerts.length === 0) {
    alerts.push({
      id: 'normal_info',
      type: 'info',
      severity: 'low',
      title: 'Optimal Weather Patterns',
      message: 'No severe weather events detected. Conditions are within stable, standard safety thresholds.'
    });
  }

  return alerts;
}

export function getActivityPlanner(current: CurrentWeather, todayDaily?: DailyWeather): ActivityScore[] {
  const t = current.temperature;
  const w = current.windSpeed;
  const p = current.precipitation;
  const code = current.weatherCode;
  
  // High precip, high wind or extreme temp drops scores significantly
  const isRaining = p > 0.5 || [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(code);
  const isSnowing = [71, 73, 75, 77, 85, 86].includes(code);
  
  const activities: { name: string; category: 'sports' | 'leisure' | 'chores' }[] = [
    { name: 'Running / Jogging', category: 'sports' },
    { name: 'Road Cycling', category: 'sports' },
    { name: 'Hiking / Nature Walk', category: 'sports' },
    { name: 'Outdoor Photography', category: 'leisure' },
    { name: 'Gardening', category: 'chores' },
    { name: 'Drying Laundry Outdoors', category: 'chores' }
  ];

  return activities.map(act => {
    let score = 100;
    let reasons: string[] = [];

    switch (act.name) {
      case 'Running / Jogging':
        // Perfect temp is 10-18C
        if (t < 5) {
          score -= 30;
          reasons.push('Temps are quite chilly for intensive running');
        } else if (t > 28) {
          score -= 40;
          reasons.push('High heat increases dehydration risk');
        } else if (t >= 10 && t <= 20) {
          score += 10; // Bonus
        }

        if (isRaining) {
          score -= 50;
          reasons.push('Rain causes slippery paths and discomfort');
        }
        if (isSnowing) {
          score -= 60;
          reasons.push('Snow/Ice can cause slipping hazards');
        }
        if (w > 25) {
          score -= 20;
          reasons.push('Strong headwind makes running physically challenging');
        }
        break;

      case 'Road Cycling':
        // Cycling is highly sensitive to wind and wet surfaces
        if (t < 8) {
          score -= 40;
          reasons.push('Cold headwind will feel freezing on a bike');
        } else if (t > 30) {
          score -= 30;
          reasons.push('Heat exhaustion risk is elevated');
        }
        if (isRaining) {
          score -= 70;
          reasons.push('Wet asphalt dramatically reduces tire grip');
        }
        if (isSnowing) {
          score -= 80;
          reasons.push('Snowy roads are extremely hazardous for narrow tires');
        }
        if (w > 30) {
          score -= 50;
          reasons.push('Dangerous crosswinds make bike control difficult');
        } else if (w > 15) {
          score -= 15;
          reasons.push('Moderate wind will add resistance');
        }
        break;

      case 'Hiking / Nature Walk':
        if (t < 0) {
          score -= 50;
          reasons.push('Sub-zero temperature requires heavy alpine gear');
        } else if (t > 32) {
          score -= 40;
          reasons.push('Intense heat makes trails exhausting and dry');
        }
        if (isRaining) {
          score -= 45;
          reasons.push('Muddy trails and reduced scenic views');
        }
        if (isSnowing) {
          score -= 50;
          reasons.push('Trails may be obscured or blocked by snow');
        }
        if (w > 35) {
          score -= 30;
          reasons.push('High winds on ridges can be hazardous');
        }
        break;

      case 'Outdoor Photography':
        // Needs good lighting, overcast is fine but heavy rain/snow is bad
        if (code === 0) {
          reasons.push('Golden hour lighting will be excellent under clear skies');
        } else if (code === 1 || code === 2) {
          reasons.push('Partly cloudy conditions offer dynamic skies and soft lighting');
        } else if (code === 3) {
          reasons.push('Overcast clouds offer highly diffused shadowless lighting');
        }
        
        if (isRaining) {
          score -= 60;
          reasons.push('Moisture can damage cameras and lens optics');
        }
        if (isSnowing) {
          score -= 40;
          reasons.push('Requires weather-sealed gear; unique but difficult conditions');
        }
        if (t < 0) {
          score -= 20;
          reasons.push('Batteries drain significantly faster in freezing cold');
        }
        break;

      case 'Gardening':
        if (t < 5) {
          score -= 60;
          reasons.push('Frost risk; soil may be too hard to work');
        } else if (t > 33) {
          score -= 40;
          reasons.push('Too hot for labor; plants will wilt rapidly');
        }
        if (isRaining) {
          score -= 50;
          reasons.push('Soggy soil and uncomfortable working conditions');
        } else if (p === 0 && t > 20 && t < 28) {
          score += 15;
          reasons.push('Perfect comfortable weather to tend to plants');
        }
        break;

      case 'Drying Laundry Outdoors':
        // Needs heat, dry air (low humidity), and light wind
        const humidity = current.humidity;
        if (isRaining || isSnowing) {
          score = 0;
          reasons.push('Laundry will get wet from active precipitation');
        } else {
          if (humidity > 80) {
            score -= 50;
            reasons.push('High humidity severely slows down drying rates');
          } else if (humidity > 60) {
            score -= 20;
            reasons.push('Slightly damp air will delay drying');
          }
          if (t < 10) {
            score -= 40;
            reasons.push('Low thermal energy limits water evaporation');
          }
          if (w < 5) {
            score -= 10;
            reasons.push('No breeze to carry moisture away');
          } else if (w > 40) {
            score -= 30;
            reasons.push('Gale-force winds might blow clothes off the lines');
          } else if (w >= 10 && w <= 25) {
            score += 15;
            reasons.push('Gentle breeze will dry clothes beautifully');
          }
        }
        break;
    }

    // Ensure score is between 0 and 100
    score = Math.max(0, Math.min(100, score));
    
    let rating: 'Excellent' | 'Good' | 'Fair' | 'Poor';
    if (score >= 85) rating = 'Excellent';
    else if (score >= 65) rating = 'Good';
    else if (score >= 40) rating = 'Fair';
    else rating = 'Poor';

    return {
      activity: act.name,
      category: act.category,
      rating,
      reason: reasons.length > 0 ? reasons.join('. ') + '.' : 'Optimal local conditions for this activity.',
      score
    };
  });
}
