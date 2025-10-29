
import React from 'react';
import type { MealPlan, Meal, MacroNutrients } from '../types';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Zap, Utensils, Sandwich, Soup, Apple, RefreshCcw } from 'lucide-react';

interface MealPlanDisplayProps {
  mealPlan: MealPlan;
  onStartOver: () => void;
}

const MealCard: React.FC<{ meal: Meal; icon: React.ReactNode; title: string, color: string }> = ({ meal, icon, title, color }) => (
  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden transform hover:scale-105 transition-transform duration-300">
    <div className="p-6">
      <div className="flex items-center mb-4">
        <div className={`p-2 rounded-full mr-4 ${color}`}>
            {icon}
        </div>
        <div>
            <div className="uppercase tracking-wide text-sm text-emerald-500 font-semibold">{title}</div>
            <p className="block mt-1 text-lg leading-tight font-medium text-black dark:text-white">{meal.name}</p>
        </div>
      </div>
      <p className="mt-2 text-gray-500 dark:text-gray-400 text-sm">{meal.description}</p>
      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-2 text-center text-xs">
        <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded"><strong>{meal.macros.calories}</strong> kcal</div>
        <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded"><strong>{meal.macros.protein}g</strong> Protein</div>
        <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded"><strong>{meal.macros.carbs}g</strong> Carbs</div>
        <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded"><strong>{meal.macros.fat}g</strong> Fat</div>
      </div>
    </div>
  </div>
);

const MacroChart: React.FC<{ data: MacroNutrients }> = ({ data }) => {
    const chartData = [
        { name: 'Protein (g)', value: data.protein },
        { name: 'Carbs (g)', value: data.carbs },
        { name: 'Fat (g)', value: data.fat },
    ];
    const COLORS = ['#10b981', '#3b82f6', '#f59e0b']; // emerald, blue, amber

    return (
        <ResponsiveContainer width="100%" height={250}>
            <PieChart>
                <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} fill="#8884d8" label>
                    {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(value) => `${value}g`} />
                <Legend />
            </PieChart>
        </ResponsiveContainer>
    );
};


const MealPlanDisplay: React.FC<MealPlanDisplayProps> = ({ mealPlan, onStartOver }) => {
  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Your Daily Meal Plan</h2>
        <button
            onClick={onStartOver}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-colors"
        >
            <RefreshCcw size={16} />
            Start Over
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
        <h3 className="text-xl font-semibold mb-4 text-center">Daily Nutritional Summary</h3>
        <div className="flex flex-col md:flex-row items-center justify-around">
            <div className="flex flex-col items-center mb-6 md:mb-0">
                <Zap className="w-12 h-12 text-amber-500 mb-2" />
                <span className="text-4xl font-bold">{mealPlan.dailyTotals.calories}</span>
                <span className="text-gray-500 dark:text-gray-400">Total Calories</span>
            </div>
            <div className="w-full md:w-2/3 h-64">
                <MacroChart data={mealPlan.dailyTotals} />
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <MealCard meal={mealPlan.breakfast} icon={<Utensils className="text-white" size={24}/>} title="Breakfast" color="bg-blue-500" />
        <MealCard meal={mealPlan.lunch} icon={<Sandwich className="text-white" size={24}/>} title="Lunch" color="bg-amber-500"/>
        <MealCard meal={mealPlan.dinner} icon={<Soup className="text-white" size={24}/>} title="Dinner" color="bg-rose-500"/>
        <MealCard meal={mealPlan.snacks} icon={<Apple className="text-white" size={24}/>} title="Snack" color="bg-violet-500"/>
      </div>
    </div>
  );
};

export default MealPlanDisplay;
