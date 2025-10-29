
import React, { useState } from 'react';
import type { UserProfile } from '../types';
import { ACTIVITY_LEVELS, GOALS } from '../constants';

interface ProfileFormProps {
  onSubmit: (profile: UserProfile) => void;
}

// Separate state for the form to handle number inputs as strings
interface FormState {
  age: string;
  sex: 'male' | 'female';
  weight: string;
  height: string;
  activityLevel: UserProfile['activityLevel'];
  goal: UserProfile['goal'];
  preferences: string;
}

// Move InputField outside to prevent recreation on every render
const InputField: React.FC<{
  name: keyof FormState;
  label: string;
  type: string;
  placeholder: string;
  unit: string;
  error?: string;
  min?: string;
  step?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}> = ({ name, label, type, placeholder, unit, error, min, step, value, onChange }) => (
  <div>
    <label htmlFor={name} className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">{label}</label>
    <div className="relative">
      <input
        type={type}
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        min={min}
        step={step}
        className={`bg-gray-50 border ${error ? 'border-red-500' : 'border-gray-300'} text-gray-900 sm:text-sm rounded-lg focus:ring-emerald-600 focus:border-emerald-600 block w-full p-2.5 pr-16 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-emerald-500 dark:focus:border-emerald-500`}
      />
      <span className="absolute inset-y-0 right-2 flex items-center text-gray-500 dark:text-gray-400 text-sm font-medium pointer-events-none">{unit}</span>
    </div>
    {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
  </div>
);

// Move SelectField outside to prevent recreation on every render
const SelectField: React.FC<{
  name: keyof FormState;
  label: string;
  options: { value: string; label: string }[];
  error?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}> = ({ name, label, options, error, value, onChange }) => (
  <div>
    <label htmlFor={name} className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">{label}</label>
    <select
      id={name}
      name={name}
      value={value}
      onChange={onChange}
      className={`bg-gray-50 border ${error ? 'border-red-500' : 'border-gray-300'} text-gray-900 sm:text-sm rounded-lg focus:ring-emerald-600 focus:border-emerald-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-emerald-500 dark:focus:border-emerald-500`}
    >
      {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
    </select>
    {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
  </div>
);

const ProfileForm: React.FC<ProfileFormProps> = ({ onSubmit }) => {
  const [profile, setProfile] = useState<FormState>({
    age: '',
    sex: 'male',
    weight: '',
    height: '',
    activityLevel: 'sedentary',
    goal: 'maintain',
    preferences: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: value,
    }));
  };
  
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    const ageNum = Number(profile.age);
    const weightNum = Number(profile.weight);
    const heightNum = Number(profile.height);

    if (!profile.age || ageNum <= 0 || ageNum > 120) newErrors.age = 'Please enter a valid age.';
    if (!profile.weight || weightNum <= 0) newErrors.weight = 'Please enter a valid weight in kg.';
    if (!profile.height || heightNum <= 0) newErrors.height = 'Please enter a valid height in cm.';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      const finalProfile: UserProfile = {
        ...profile,
        age: Number(profile.age),
        weight: Number(profile.weight),
        height: Number(profile.height),
      };
      onSubmit(finalProfile);
    }
  };



  return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg">
      <h2 className="text-3xl font-bold mb-2 text-center text-gray-900 dark:text-white">Create Your Profile</h2>
      <p className="text-center text-gray-600 dark:text-gray-300 mb-8">Tell us about yourself to get a personalized diet plan.</p>
      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InputField name="age" label="Age" type="number" placeholder="e.g., 25" unit="years" error={errors.age} min="1" value={profile.age} onChange={handleChange} />
            <SelectField name="sex" label="Sex" options={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }]} value={profile.sex} onChange={handleChange} />
            <InputField name="weight" label="Weight" type="number" placeholder="e.g., 70" unit="kg" error={errors.weight} min="1" value={profile.weight} onChange={handleChange} />
            <InputField name="height" label="Height" type="number" placeholder="e.g., 175" unit="cm" error={errors.height} min="1" value={profile.height} onChange={handleChange} />
        </div>
        <SelectField name="activityLevel" label="Activity Level" options={ACTIVITY_LEVELS} value={profile.activityLevel} onChange={handleChange} />
        <SelectField name="goal" label="Primary Goal" options={GOALS} value={profile.goal} onChange={handleChange} />
        <div>
          <label htmlFor="preferences" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Dietary Preferences & Allergies</label>
          <textarea
            id="preferences"
            name="preferences"
            value={profile.preferences}
            onChange={handleChange}
            rows={3}
            className="bg-gray-50 border border-gray-300 text-gray-900 sm:text-sm rounded-lg focus:ring-emerald-600 focus:border-emerald-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
            placeholder="e.g., vegetarian, lactose intolerant, allergic to peanuts"
          ></textarea>
        </div>
        <button type="submit" className="w-full text-white bg-emerald-600 hover:bg-emerald-700 focus:ring-4 focus:outline-none focus:ring-emerald-300 font-medium rounded-lg text-sm px-5 py-3 text-center dark:bg-emerald-600 dark:hover:bg-emerald-700 dark:focus:ring-emerald-800 transition-colors duration-200">
          Generate My Plan
        </button>
      </form>
    </div>
  );
};

export default ProfileForm;