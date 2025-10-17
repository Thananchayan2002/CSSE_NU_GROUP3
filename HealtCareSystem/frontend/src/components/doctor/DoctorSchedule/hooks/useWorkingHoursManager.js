import { useState, useCallback } from "react";
import { ApiService } from "../services/ApiService";
import { DateService } from "../services/DateService";
import { DEFAULT_WORKING_HOURS } from "../constants";

export const useWorkingHoursManager = (user, showToast) => {
  const [workingHours, setWorkingHours] = useState(DEFAULT_WORKING_HOURS);
  const [scheduleWeekStart, setScheduleWeekStart] = useState(null);
  const [savingSchedule, setSavingSchedule] = useState(false);

  const loadSchedule = useCallback(async () => {
    if (!user?.email) return;

    try {
      const data = await ApiService.fetchDoctorSchedule(user.email, DateService.formatLocalDate(new Date()));
      const mapped = { ...DEFAULT_WORKING_HOURS };
      
      data.entries?.forEach(entry => {
        mapped[entry.day] = {
          enabled: entry.enabled,
          start: entry.start || '09:00',
          end: entry.end || '17:00',
          hasLunch: entry.hasLunch || false,
          lunchStart: entry.lunchStart || '',
          lunchEnd: entry.lunchEnd || ''
        };
      });
      
      setWorkingHours(mapped);
      setScheduleWeekStart(data.weekStart ? DateService.formatLocalDate(new Date(data.weekStart)) : DateService.formatLocalDate(new Date()));
    } catch (error) {
      console.error('Failed to load schedule', error);
      setScheduleWeekStart(DateService.formatLocalDate(new Date()));
    }
  }, [user?.email]);

  const saveSchedule = async () => {
    try {
      setSavingSchedule(true);
      const entries = Object.entries(workingHours).map(([day, hours]) => ({
        day,
        enabled: !!hours.enabled,
        start: hours.start || '',
        end: hours.end || '',
        hasLunch: !!hours.hasLunch,
        lunchStart: hours.lunchStart || '',
        lunchEnd: hours.lunchEnd || ''
      }));

      const payload = {
        email: user.email,
        weekStart: scheduleWeekStart || DateService.formatLocalDate(new Date()),
        entries
      };

      const data = await ApiService.saveDoctorSchedule(payload);
      showToast('Schedule saved successfully', 'success');
      return data;
    } catch (error) {
      console.error('Error saving schedule', error);
      showToast('Failed to save schedule', 'error');
      throw error;
    } finally {
      setSavingSchedule(false);
    }
  };

  return {
    workingHours,
    setWorkingHours,
    scheduleWeekStart,
    savingSchedule,
    loadSchedule,
    saveSchedule
  };
};