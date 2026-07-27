import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface LearningState {
  unlockedCourseIds: string[];
  loadUnlockedCourses: () => Promise<void>;
  unlockCourse: (courseId: string) => Promise<void>;
  isCourseUnlocked: (courseId: string) => boolean;
}

export const useLearningStore = create<LearningState>((set, get) => ({
  unlockedCourseIds: [],

  loadUnlockedCourses: async () => {
    try {
      const unlockedStr = await AsyncStorage.getItem('unlocked_courses');
      set({
        unlockedCourseIds: unlockedStr ? JSON.parse(unlockedStr) : []
      });
    } catch (e) {
      console.error("Error loading unlocked courses:", e);
    }
  },

  unlockCourse: async (courseId: string) => {
    try {
      const { unlockedCourseIds } = get();
      if (!unlockedCourseIds.includes(courseId)) {
        const updated = [...unlockedCourseIds, courseId];
        set({ unlockedCourseIds: updated });
        await AsyncStorage.setItem('unlocked_courses', JSON.stringify(updated));
      }
    } catch (e) {
      console.error("Error saving unlocked course:", e);
    }
  },

  isCourseUnlocked: (courseId: string) => {
    // Premium courses that require unlocking
    const premiumCourseIds = ['1', '3', '7', '10', '13', '17'];
    if (!premiumCourseIds.includes(courseId)) {
      return true; // Non-premium courses are unlocked by default
    }
    return get().unlockedCourseIds.includes(courseId);
  }
}));
