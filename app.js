// ============================================
// AI FITNESS EXPERIENCE - APPLICATION LOGIC
// ============================================

// ============================================
// STATE MANAGEMENT
// ============================================
const AppState = {
  currentRole: 'athlete',
  currentScreen: 'workoutInputScreen',
  workouts: [],
  currentWorkout: null,
  
  init() {
    this.loadFromStorage();
  },
  
  loadFromStorage() {
    const stored = localStorage.getItem('aiFitnessData');
    if (stored) {
      const data = JSON.parse(stored);
      this.workouts = data.workouts || [];
      this.currentRole = data.currentRole || 'athlete';
    }
  },
  
  saveToStorage() {
    localStorage.setItem('aiFitnessData', JSON.stringify({
      workouts: this.workouts,
      currentRole: this.currentRole
    }));
  },
  
  addWorkout(workout) {
    this.workouts.push({
      ...workout,
      id: Date.now(),
      date: new Date().toISOString()
    });
    this.saveToStorage();
  },
  
  getRecentWorkouts(limit = 7) {
    return this.workouts.slice(-limit).reverse();
  }
};

// ============================================
// SCREEN NAVIGATION
// ============================================
const Navigation = {
  showScreen(screenId) {
    // Hide all screens
    document.querySelectorAll('.screen').forEach(screen => {
      screen.classList.remove('active');
    });
    
    // Show selected screen
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
      targetScreen.classList.add('active');
      AppState.currentScreen = screenId;
    }
  },
  
  switchRole(role) {
    AppState.currentRole = role;
    AppState.saveToStorage();
    
    // Update button states
    document.querySelectorAll('.role-btn').forEach(btn => {
      btn.classList.remove('active');
      if (btn.dataset.role === role) {
        btn.classList.add('active');
      }
    });
    
    // Navigate to appropriate screen
    if (role === 'athlete') {
      this.showScreen('workoutInputScreen');
    } else {
      this.showScreen('coachScreen');
      CoachView.render();
    }
  }
};

// ============================================
// AI FEEDBACK ENGINE
// ============================================
const AIEngine = {
  generateFeedback(workout) {
    const score = this.calculatePerformanceScore(workout);
    const tips = this.generateTips(workout);
    const recovery = this.generateRecovery(workout);
    const metrics = this.calculateMetrics(workout);
    
    return { score, tips, recovery, metrics };
  },
  
  calculatePerformanceScore(workout) {
    // Score based on duration and intensity
    const baseScore = (workout.duration * workout.intensity) / 10;
    const normalized = Math.min(100, Math.round(baseScore));
    
    let rating = 'Good';
    let message = 'Solid workout! You\'re making progress.';
    
    if (normalized >= 80) {
      rating = 'Excellent';
      message = '🔥 Outstanding performance! You pushed your limits today.';
    } else if (normalized >= 60) {
      rating = 'Great';
      message = '🌟 Great job! You\'re building momentum.';
    } else if (normalized >= 40) {
      rating = 'Good';
      message = '👍 Nice work! Consistency is key.';
    } else {
      rating = 'Light';
      message = '✨ Every workout counts! Recovery sessions are important too.';
    }
    
    return { score: normalized, rating, message };
  },
  
  calculateMetrics(workout) {
    const caloriesBurned = Math.round(workout.duration * workout.intensity * 8);
    const effortScore = workout.intensity * 10;
    const totalWorkouts = AppState.workouts.length;
    const weekStreak = this.calculateStreak();
    
    return {
      calories: caloriesBurned,
      effort: effortScore,
      total: totalWorkouts,
      streak: weekStreak
    };
  },
  
  calculateStreak() {
    const recent = AppState.getRecentWorkouts(7);
    return recent.length;
  },
  
  generateTips(workout) {
    const tips = [];
    const { type, intensity, duration } = workout;
    
    // Intensity-based tips
    if (intensity >= 8) {
      tips.push({
        icon: '⚡',
        title: 'High Intensity Detected',
        description: 'Great effort! Ensure you schedule a recovery day within 48 hours to prevent overtraining.'
      });
    } else if (intensity <= 4) {
      tips.push({
        icon: '📈',
        title: 'Room for Growth',
        description: 'Consider gradually increasing intensity to build strength and endurance over time.'
      });
    }
    
    // Duration-based tips
    if (duration >= 60) {
      tips.push({
        icon: '💧',
        title: 'Hydration Reminder',
        description: 'Long session detected! Make sure to replenish fluids and electrolytes post-workout.'
      });
    }
    
    // Type-specific tips
    const typeTips = {
      'Cardio': {
        icon: '🏃',
        title: 'Cardio Optimization',
        description: 'Mix in interval training to improve cardiovascular efficiency and burn more calories.'
      },
      'Strength': {
        icon: '💪',
        title: 'Progressive Overload',
        description: 'Gradually increase weight or reps each week to continue building muscle strength.'
      },
      'HIIT': {
        icon: '⚡',
        title: 'HIIT Recovery',
        description: 'Allow 24-48 hours between HIIT sessions for optimal recovery and performance.'
      },
      'Yoga': {
        icon: '🧘',
        title: 'Mindful Practice',
        description: 'Focus on breath control and alignment to maximize flexibility and stress reduction benefits.'
      },
      'Sports': {
        icon: '⚽',
        title: 'Skill Development',
        description: 'Complement sport-specific training with strength and conditioning for better performance.'
      }
    };
    
    if (typeTips[type]) {
      tips.push(typeTips[type]);
    }
    
    // General tip
    tips.push({
      icon: '📊',
      title: 'Track Your Progress',
      description: 'Keep logging workouts to see trends and patterns. AI gets smarter with more data!'
    });
    
    return tips.slice(0, 4);
  },
  
  generateRecovery(workout) {
    const { intensity } = workout;
    
    let hours = 24;
    let activities = [];
    let nutrition = '';
    
    if (intensity >= 8) {
      hours = 48;
      activities = ['Light stretching', 'Foam rolling', 'Walking', 'Sleep 8+ hours'];
      nutrition = 'High protein intake (1.6-2.2g/kg body weight) and complex carbs to replenish glycogen stores.';
    } else if (intensity >= 6) {
      hours = 36;
      activities = ['Active recovery (yoga, walking)', 'Stretching', 'Sleep 7-8 hours'];
      nutrition = 'Balanced meals with lean protein and vegetables. Stay hydrated throughout the day.';
    } else {
      hours = 24;
      activities = ['Light movement', 'Gentle stretching', 'Normal sleep routine'];
      nutrition = 'Continue normal balanced diet. Focus on whole foods and adequate hydration.';
    }
    
    return { hours, activities, nutrition };
  },
  
  detectPatterns(workouts) {
    if (workouts.length < 3) {
      return [{
        type: 'info',
        title: 'Building Data',
        description: 'Continue logging workouts to unlock pattern detection and insights.'
      }];
    }
    
    const patterns = [];
    const avgIntensity = workouts.reduce((sum, w) => sum + w.intensity, 0) / workouts.length;
    const types = workouts.map(w => w.type);
    const uniqueTypes = [...new Set(types)];
    
    // Consistency pattern
    if (workouts.length >= 5) {
      patterns.push({
        type: 'success',
        title: 'Strong Consistency',
        description: `${workouts.length} workouts logged recently. Excellent training rhythm!`
      });
    }
    
    // Intensity pattern
    if (avgIntensity >= 7) {
      patterns.push({
        type: 'warning',
        title: 'High Average Intensity',
        description: `Average intensity: ${avgIntensity.toFixed(1)}/10. Consider incorporating lower intensity recovery sessions.`
      });
    }
    
    // Variety pattern
    if (uniqueTypes.length === 1) {
      patterns.push({
        type: 'info',
        title: 'Low Variety',
        description: 'All recent workouts are the same type. Consider cross-training for balanced fitness.'
      });
    } else if (uniqueTypes.length >= 3) {
      patterns.push({
        type: 'success',
        title: 'Great Variety',
        description: `Training across ${uniqueTypes.length} different modalities. Excellent for overall fitness!`
      });
    }
    
    return patterns;
  },
  
  assessRisks(workouts) {
    if (workouts.length < 3) {
      return [{
        level: 'low',
        title: 'Insufficient Data',
        description: 'Need more workout history to assess injury risk patterns.'
      }];
    }
    
    const risks = [];
    const recentIntensity = workouts.slice(0, 3).map(w => w.intensity);
    const avgRecentIntensity = recentIntensity.reduce((a, b) => a + b, 0) / recentIntensity.length;
    
    // Overtraining risk
    if (avgRecentIntensity >= 8 && workouts.length >= 5) {
      risks.push({
        level: 'high',
        title: '⚠️ Overtraining Risk',
        description: 'Multiple consecutive high-intensity sessions detected. Recommend scheduling rest days.'
      });
    }
    
    // Inconsistency risk
    if (workouts.length < 3 && AppState.workouts.length > 10) {
      risks.push({
        level: 'medium',
        title: '📉 Decreased Activity',
        description: 'Recent workout frequency has dropped. Consistency is key for maintaining progress.'
      });
    }
    
    // Low risk
    if (risks.length === 0) {
      risks.push({
        level: 'low',
        title: '✅ Low Risk Profile',
        description: 'Training patterns look healthy. Continue current approach with periodic assessments.'
      });
    }
    
    return risks;
  },
  
  generateCoachingSuggestions(workouts) {
    if (workouts.length < 3) {
      return [{
        icon: '📝',
        title: 'Establish Baseline',
        description: 'Have athlete log at least 1 week of workouts to establish performance baseline.'
      }];
    }
    
    const suggestions = [];
    const avgIntensity = workouts.reduce((sum, w) => sum + w.intensity, 0) / workouts.length;
    const avgDuration = workouts.reduce((sum, w) => sum + w.duration, 0) / workouts.length;
    
    // Periodization suggestion
    suggestions.push({
      icon: '📅',
      title: 'Implement Periodization',
      description: 'Create a structured plan with progressive overload and deload weeks for optimal adaptation.'
    });
    
    // Intensity management
    if (avgIntensity >= 7.5) {
      suggestions.push({
        icon: '⚖️',
        title: 'Balance Intensity',
        description: 'High average intensity detected. Incorporate 2-3 lower intensity sessions per week for recovery.'
      });
    }
    
    // Duration optimization
    if (avgDuration < 30) {
      suggestions.push({
        icon: '⏱️',
        title: 'Extend Session Duration',
        description: 'Consider gradually increasing workout duration to 45-60 minutes for better adaptations.'
      });
    }
    
    // Specificity
    suggestions.push({
      icon: '🎯',
      title: 'Goal-Specific Training',
      description: 'Align workout selection with athlete\'s primary goals (strength, endurance, mobility, etc.).'
    });
    
    return suggestions.slice(0, 4);
  },
  
  generateNextWorkout(workouts) {
    if (workouts.length === 0) {
      return {
        type: 'Cardio',
        duration: 30,
        intensity: 5,
        rationale: 'Start with a moderate cardio session to establish your baseline fitness level.'
      };
    }
    
    const lastWorkout = workouts[0];
    const avgIntensity = workouts.slice(0, 3).reduce((sum, w) => sum + w.intensity, 0) / Math.min(3, workouts.length);
    
    let nextType = lastWorkout.type;
    let nextDuration = lastWorkout.duration;
    let nextIntensity = lastWorkout.intensity;
    let rationale = '';
    
    // Recovery logic
    if (lastWorkout.intensity >= 8) {
      nextType = 'Yoga';
      nextDuration = 30;
      nextIntensity = 3;
      rationale = 'Your last workout was intense. Focus on active recovery with yoga or stretching.';
    }
    // Progressive overload
    else if (avgIntensity < 6) {
      nextIntensity = Math.min(10, lastWorkout.intensity + 1);
      nextDuration = Math.min(90, lastWorkout.duration + 5);
      rationale = 'Gradually increase intensity to continue building fitness and strength.';
    }
    // Variety
    else if (workouts.slice(0, 3).every(w => w.type === lastWorkout.type)) {
      const types = ['Cardio', 'Strength', 'HIIT', 'Yoga'];
      nextType = types.find(t => t !== lastWorkout.type) || 'Cardio';
      rationale = 'Mix up your routine with different training modalities for balanced fitness.';
    }
    // Maintain
    else {
      rationale = 'Continue with consistent training. You\'re building great momentum!';
    }
    
    return { type: nextType, duration: nextDuration, intensity: nextIntensity, rationale };
  }
};

// ============================================
// UI COMPONENTS
// ============================================
const UI = {
  renderFeedback(feedback, workout) {
    // Performance Summary
    const summaryEl = document.getElementById('performanceSummary');
    summaryEl.innerHTML = `
      <div class="card" style="background: var(--gradient-card);">
        <h4 style="font-size: var(--font-size-2xl); font-weight: 700; margin-bottom: var(--space-sm);">
          ${feedback.score.rating} Performance
        </h4>
        <p style="color: var(--color-text-secondary); margin-bottom: var(--space-md);">
          ${feedback.score.message}
        </p>
        <div style="background: rgba(255,255,255,0.1); padding: var(--space-md); border-radius: var(--radius-md);">
          <div style="font-size: var(--font-size-3xl); font-weight: 700; color: var(--color-primary);">
            ${feedback.score.score}/100
          </div>
          <div style="font-size: var(--font-size-sm); color: var(--color-text-muted);">Performance Score</div>
        </div>
      </div>
    `;
    
    // Key Metrics
    const metricsEl = document.getElementById('keyMetrics');
    metricsEl.innerHTML = `
      <div class="metric-card">
        <span class="metric-value">🔥 ${feedback.metrics.calories}</span>
        <span class="metric-label">Calories Burned</span>
      </div>
      <div class="metric-card">
        <span class="metric-value">${feedback.metrics.effort}%</span>
        <span class="metric-label">Effort Level</span>
      </div>
      <div class="metric-card">
        <span class="metric-value">${feedback.metrics.total}</span>
        <span class="metric-label">Total Workouts</span>
      </div>
      <div class="metric-card">
        <span class="metric-value">${feedback.metrics.streak} 📅</span>
        <span class="metric-label">Week Streak</span>
      </div>
    `;
    
    // Improvement Tips
    const tipsEl = document.getElementById('improvementTips');
    tipsEl.innerHTML = feedback.tips.map(tip => `
      <li class="tip-item">
        <div class="tip-icon">${tip.icon}</div>
        <div class="tip-content">
          <div class="tip-title">${tip.title}</div>
          <div class="tip-description">${tip.description}</div>
        </div>
      </li>
    `).join('');
    
    // Recovery Plan
    const recoveryEl = document.getElementById('recoveryPlan');
    recoveryEl.innerHTML = `
      <div class="card" style="background: var(--color-bg-card);">
        <div style="margin-bottom: var(--space-md);">
          <div style="font-size: var(--font-size-xl); font-weight: 600; margin-bottom: var(--space-sm);">
            Recommended Recovery: ${feedback.recovery.hours} hours
          </div>
          <p style="color: var(--color-text-secondary); font-size: var(--font-size-sm); margin-bottom: var(--space-md);">
            ${feedback.recovery.nutrition}
          </p>
        </div>
        <div style="background: rgba(255,255,255,0.05); padding: var(--space-md); border-radius: var(--radius-md);">
          <div style="font-weight: 600; margin-bottom: var(--space-sm);">Recovery Activities:</div>
          <ul style="list-style: none;">
            ${feedback.recovery.activities.map(activity => `
              <li style="padding: 0.25rem 0; color: var(--color-text-secondary);">
                <span style="color: var(--color-success); margin-right: 0.5rem;">✓</span>${activity}
              </li>
            `).join('')}
          </ul>
        </div>
      </div>
    `;
  },
  
  renderWorkoutHistory(workouts) {
    const historyEl = document.getElementById('workoutHistory');
    
    if (workouts.length === 0) {
      historyEl.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📊</div>
          <div class="empty-title">No Workouts Yet</div>
          <div class="empty-description">Athlete hasn't logged any workouts</div>
        </div>
      `;
      return;
    }
    
    historyEl.innerHTML = workouts.map(workout => {
      const date = new Date(workout.date);
      const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      
      return `
        <div class="workout-item">
          <div class="workout-info">
            <div class="workout-type-text">${workout.type}</div>
            <div class="workout-meta">${dateStr} • ${workout.notes || 'No notes'}</div>
          </div>
          <div class="workout-stats">
            <div class="workout-duration">${workout.duration}min</div>
            <div class="workout-intensity">Intensity: ${workout.intensity}/10</div>
          </div>
        </div>
      `;
    }).join('');
  },
  
  renderPatterns(patterns) {
    const patternsEl = document.getElementById('aiPatterns');
    patternsEl.innerHTML = patterns.map(pattern => {
      const badgeClass = pattern.type === 'success' ? 'badge-success' : 
                         pattern.type === 'warning' ? 'badge-warning' : 'badge-info';
      return `
        <div class="tip-item">
          <div class="tip-icon">${pattern.type === 'success' ? '✓' : pattern.type === 'warning' ? '⚠' : 'ℹ'}</div>
          <div class="tip-content">
            <div class="tip-title">
              ${pattern.title}
              <span class="badge ${badgeClass}" style="margin-left: var(--space-sm);">${pattern.type}</span>
            </div>
            <div class="tip-description">${pattern.description}</div>
          </div>
        </div>
      `;
    }).join('');
  },
  
  renderRisks(risks) {
    const risksEl = document.getElementById('riskAssessment');
    risksEl.innerHTML = risks.map(risk => {
      const badgeClass = risk.level === 'high' ? 'badge-warning' : 
                         risk.level === 'medium' ? 'badge-info' : 'badge-success';
      return `
        <div class="card" style="background: var(--color-bg-card); margin-bottom: var(--space-md);">
          <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: var(--space-sm);">
            <div style="font-weight: 600; font-size: var(--font-size-base);">${risk.title}</div>
            <span class="badge ${badgeClass}">${risk.level} risk</span>
          </div>
          <p style="color: var(--color-text-secondary); font-size: var(--font-size-sm);">${risk.description}</p>
        </div>
      `;
    }).join('');
  },
  
  renderCoachingSuggestions(suggestions) {
    const suggestionsEl = document.getElementById('coachingSuggestions');
    suggestionsEl.innerHTML = suggestions.map(suggestion => `
      <li class="tip-item">
        <div class="tip-icon">${suggestion.icon}</div>
        <div class="tip-content">
          <div class="tip-title">${suggestion.title}</div>
          <div class="tip-description">${suggestion.description}</div>
        </div>
      </li>
    `).join('');
  },
  
  renderNextWorkout(recommendation) {
    const nextWorkoutEl = document.getElementById('nextWorkoutRec');
    nextWorkoutEl.innerHTML = `
      <div class="card" style="background: var(--gradient-card);">
        <h4 style="font-size: var(--font-size-xl); font-weight: 700; margin-bottom: var(--space-md);">
          Recommended: ${recommendation.type}
        </h4>
        <div class="metric-grid" style="margin-bottom: var(--space-md);">
          <div class="metric-card">
            <span class="metric-value">${recommendation.duration}</span>
            <span class="metric-label">Minutes</span>
          </div>
          <div class="metric-card">
            <span class="metric-value">${recommendation.intensity}/10</span>
            <span class="metric-label">Intensity</span>
          </div>
        </div>
        <p style="color: var(--color-text-secondary); font-size: var(--font-size-sm);">
          ${recommendation.rationale}
        </p>
      </div>
    `;
  },
  
  renderFocusAreas(workouts) {
    const focusEl = document.getElementById('focusAreas');
    const areas = [
      { name: 'Consistency', progress: Math.min(100, (workouts.length / 10) * 100), icon: '📅' },
      { name: 'Intensity Balance', progress: 75, icon: '⚖️' },
      { name: 'Variety', progress: 60, icon: '🎯' }
    ];
    
    focusEl.innerHTML = areas.map(area => `
      <div style="margin-bottom: var(--space-lg);">
        <div style="display: flex; justify-content: space-between; margin-bottom: var(--space-sm);">
          <span style="font-weight: 600;">
            <span style="margin-right: var(--space-xs);">${area.icon}</span>
            ${area.name}
          </span>
          <span style="color: var(--color-text-muted);">${Math.round(area.progress)}%</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" style="width: ${area.progress}%;"></div>
        </div>
      </div>
    `).join('');
  },
  
  renderProgressMetrics(workouts) {
    const progressEl = document.getElementById('progressMetrics');
    const totalDuration = workouts.reduce((sum, w) => sum + w.duration, 0);
    const avgIntensity = workouts.length > 0 ? 
      (workouts.reduce((sum, w) => sum + w.intensity, 0) / workouts.length).toFixed(1) : 0;
    
    progressEl.innerHTML = `
      <div class="metric-card">
        <span class="metric-value">${workouts.length}</span>
        <span class="metric-label">Total Workouts</span>
      </div>
      <div class="metric-card">
        <span class="metric-value">${totalDuration}</span>
        <span class="metric-label">Total Minutes</span>
      </div>
      <div class="metric-card">
        <span class="metric-value">${avgIntensity}</span>
        <span class="metric-label">Avg Intensity</span>
      </div>
      <div class="metric-card">
        <span class="metric-value">🔥</span>
        <span class="metric-label">On Fire!</span>
      </div>
    `;
  }
};

// ============================================
// COACH VIEW
// ============================================
const CoachView = {
  render() {
    const workouts = AppState.getRecentWorkouts();
    const patterns = AIEngine.detectPatterns(workouts);
    const risks = AIEngine.assessRisks(workouts);
    const suggestions = AIEngine.generateCoachingSuggestions(workouts);
    
    UI.renderWorkoutHistory(workouts);
    UI.renderPatterns(patterns);
    UI.renderRisks(risks);
    UI.renderCoachingSuggestions(suggestions);
  }
};

// ============================================
// EVENT HANDLERS
// ============================================

// Role Switching
document.getElementById('athleteRoleBtn').addEventListener('click', () => {
  Navigation.switchRole('athlete');
});

document.getElementById('coachRoleBtn').addEventListener('click', () => {
  Navigation.switchRole('coach');
});

// Workout Type Selection
document.querySelectorAll('.workout-type-card').forEach(card => {
  card.addEventListener('click', () => {
    // Remove previous selection
    document.querySelectorAll('.workout-type-card').forEach(c => c.classList.remove('selected'));
    // Add selection to clicked card
    card.classList.add('selected');
    // Update hidden input
    document.getElementById('workoutType').value = card.dataset.type;
  });
});

// Intensity Slider
const intensitySlider = document.getElementById('intensity');
const intensityValue = document.getElementById('intensityValue');
intensitySlider.addEventListener('input', (e) => {
  intensityValue.textContent = e.target.value;
});

// Workout Form Submission
document.getElementById('workoutForm').addEventListener('submit', (e) => {
  e.preventDefault();
  
  const submitBtn = document.getElementById('submitWorkoutBtn');
  submitBtn.classList.add('btn-loading');
  
  // Collect form data
  const formData = {
    type: document.getElementById('workoutType').value,
    duration: parseInt(document.getElementById('duration').value),
    intensity: parseInt(document.getElementById('intensity').value),
    heartRate: parseInt(document.getElementById('heartRate').value) || null,
    notes: document.getElementById('notes').value
  };
  
  // Validate workout type selected
  if (!formData.type) {
    alert('Please select a workout type');
    submitBtn.classList.remove('btn-loading');
    return;
  }
  
  // Simulate AI processing
  setTimeout(() => {
    // Save workout
    AppState.addWorkout(formData);
    AppState.currentWorkout = formData;
    
    // Generate AI feedback
    const feedback = AIEngine.generateFeedback(formData);
    
    // Render feedback
    UI.renderFeedback(feedback, formData);
    
    // Show feedback screen
    Navigation.showScreen('feedbackScreen');
    
    // Reset form
    document.getElementById('workoutForm').reset();
    document.querySelectorAll('.workout-type-card').forEach(c => c.classList.remove('selected'));
    intensityValue.textContent = '5';
    submitBtn.classList.remove('btn-loading');
  }, 1000);
});

// Navigation Buttons
document.getElementById('nextWorkoutBtn').addEventListener('click', () => {
  const workouts = AppState.getRecentWorkouts();
  const recommendation = AIEngine.generateNextWorkout(workouts);
  
  UI.renderNextWorkout(recommendation);
  UI.renderFocusAreas(workouts);
  UI.renderProgressMetrics(workouts);
  
  Navigation.showScreen('actionScreen');
});

document.getElementById('backToInputBtn').addEventListener('click', () => {
  Navigation.showScreen('workoutInputScreen');
});

document.getElementById('adjustPlanBtn').addEventListener('click', () => {
  alert('Training plan adjustment feature coming soon! This would integrate with your training platform.');
});

document.getElementById('saveInsightBtn').addEventListener('click', () => {
  alert('✅ Insight saved to your profile!');
});

document.getElementById('shareCoachBtn').addEventListener('click', () => {
  alert('📤 Shared with your coach! They will receive a notification.');
});

document.getElementById('backHomeBtn').addEventListener('click', () => {
  if (AppState.currentRole === 'athlete') {
    Navigation.showScreen('workoutInputScreen');
  } else {
    Navigation.showScreen('coachScreen');
  }
});

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  AppState.init();
  
  // Set initial role
  Navigation.switchRole(AppState.currentRole);
  
  console.log('🏋️ AI Fitness Experience Loaded');
  console.log('📊 Workouts in storage:', AppState.workouts.length);
});
