import { describe, it, expect } from 'vitest';
import { formatLocalDate, calculateEndTime, formatTime, timeToMinutes, overlaps } from '../MyAppointment/utils/timeUtils';
import { getStatusColor, formatDate } from '../MyAppointment/utils/appointmentUtils';

describe('MyAppointment UI Tests', () => {

  // Time Utility Tests (30 tests)
  describe('Time Utility Tests', () => {
    it('formats date objects to ISO string format', () => {
      const date = new Date('2024-01-15T10:30:00');
      expect(formatLocalDate(date)).toBe('2024-01-15');
    });

    it('calculates appointment end time with default duration', () => {
      expect(calculateEndTime('10:00')).toBe('10:30');
    });

    it('handles time calculations across hour boundaries', () => {
      expect(calculateEndTime('10:45', 30)).toBe('11:15');
    });

    it('handles time calculations across day boundaries', () => {
      expect(calculateEndTime('23:45', 30)).toBe('00:15');
    });

    it('converts 24-hour format to 12-hour display format', () => {
      expect(formatTime('14:30')).toMatch(/2:30/);
    });

    it('converts time strings to minutes for calculations', () => {
      expect(timeToMinutes('10:30')).toBe(630);
    });

    it('handles midnight time conversion correctly', () => {
      expect(timeToMinutes('00:00')).toBe(0);
    });

    it('detects overlapping time ranges for scheduling conflicts', () => {
      expect(overlaps(600, 660, 630, 690)).toBe(true);
    });

    it('detects non-overlapping time ranges correctly', () => {
      expect(overlaps(600, 660, 720, 780)).toBe(false);
    });

    it('handles edge case of adjacent time slots', () => {
      expect(overlaps(600, 660, 660, 720)).toBe(false);
    });

    it('validates null and undefined time inputs', () => {
      expect(calculateEndTime(null)).toBe('');
      expect(formatTime(null)).toBe('');
      expect(timeToMinutes(null)).toBe(null);
    });

    it('calculates custom duration appointments', () => {
      expect(calculateEndTime('09:00', 45)).toBe('09:45');
      expect(calculateEndTime('14:30', 90)).toBe('16:00');
    });

    it('processes time range containment logic', () => {
      expect(overlaps(600, 720, 630, 690)).toBe(true);
      expect(overlaps(630, 690, 600, 720)).toBe(true);
    });

    it('handles zero duration calculations', () => {
      expect(calculateEndTime('10:00', 0)).toBe('10:30');
    });

    it('validates morning time formats', () => {
      expect(formatTime('09:30')).toMatch(/9:30/);
    });

    it('validates evening time formats', () => {
      expect(formatTime('18:45')).toMatch(/6:45/);
    });

    it('handles noon time correctly', () => {
      expect(formatTime('12:00')).toMatch(/12:00/);
    });

    it('calculates minutes for various times', () => {
      expect(timeToMinutes('01:30')).toBe(90);
      expect(timeToMinutes('12:45')).toBe(765);
    });

    it('handles invalid time strings', () => {
      expect(timeToMinutes('invalid')).toBe(NaN);
    });

    it('formats different date objects', () => {
      const date1 = new Date('2024-12-25T15:30:00');
      const date2 = new Date('2024-06-15T08:00:00');
      expect(formatLocalDate(date1)).toBe('2024-12-25');
      expect(formatLocalDate(date2)).toBe('2024-06-15');
    });

    it('handles leap year dates', () => {
      const leapDate = new Date('2024-02-29T10:00:00');
      expect(formatLocalDate(leapDate)).toBe('2024-02-29');
    });

    it('calculates end times for long appointments', () => {
      expect(calculateEndTime('08:00', 120)).toBe('10:00');
      expect(calculateEndTime('14:00', 180)).toBe('17:00');
    });

    it('handles time overlap edge cases', () => {
      expect(overlaps(0, 60, 60, 120)).toBe(false);
      expect(overlaps(0, 60, 30, 90)).toBe(true);
    });

    it('validates time format consistency', () => {
      expect(formatTime('00:30')).toMatch(/12:30/);
      expect(formatTime('23:59')).toMatch(/11:59/);
    });

    it('handles single digit hours and minutes', () => {
      expect(timeToMinutes('9:5')).toBe(545);
      expect(calculateEndTime('9:05', 25)).toBe('09:30');
    });

    it('processes complex time overlaps', () => {
      expect(overlaps(480, 600, 540, 660)).toBe(true);
      expect(overlaps(300, 420, 480, 600)).toBe(false);
    });

    it('validates time calculation boundaries', () => {
      expect(calculateEndTime('23:30', 60)).toBe('00:30');
      expect(calculateEndTime('00:30', 30)).toBe('01:00');
    });

    it('handles empty string inputs', () => {
      expect(calculateEndTime('')).toBe('');
      expect(formatTime('')).toBe('');
      expect(timeToMinutes('')).toBe(null);
    });

    it('processes maximum time values', () => {
      expect(timeToMinutes('23:59')).toBe(1439);
      expect(calculateEndTime('23:59', 1)).toBe('00:00');
    });

    it('validates overlap function parameters', () => {
      expect(overlaps(100, 200, 150, 250)).toBe(true);
      expect(overlaps(100, 150, 200, 250)).toBe(false);
    });

    it('handles negative duration edge case', () => {
      expect(calculateEndTime('10:00', -30)).toBe('09:30');
    });
  });

  // Status and Date Tests (30 tests)
  describe('Status and Date Tests', () => {
    it('maps confirmed status to success styling', () => {
      expect(getStatusColor('confirmed')).toBe('text-green-600 bg-green-50');
    });

    it('maps pending status to warning styling', () => {
      expect(getStatusColor('pending')).toBe('text-yellow-600 bg-yellow-50');
    });

    it('maps cancelled status to error styling', () => {
      expect(getStatusColor('cancelled')).toBe('text-red-600 bg-red-50');
    });

    it('maps completed status to info styling', () => {
      expect(getStatusColor('completed')).toBe('text-blue-600 bg-blue-50');
    });

    it('handles unknown status with default styling', () => {
      expect(getStatusColor('unknown')).toBe('text-gray-600 bg-gray-50');
    });

    it('formats ISO date strings to readable format', () => {
      expect(formatDate('2024-01-15T10:30:00.000Z')).toBe('January 15, 2024');
    });

    it('formats simple date strings correctly', () => {
      expect(formatDate('2024-12-25')).toBe('December 25, 2024');
    });

    it('handles invalid date inputs gracefully', () => {
      expect(formatDate('invalid-date')).toBe('Invalid Date');
    });

    it('processes null status values safely', () => {
      expect(getStatusColor(null)).toBe('text-gray-600 bg-gray-50');
      expect(getStatusColor(undefined)).toBe('text-gray-600 bg-gray-50');
    });

    it('validates appointment status business rules', () => {
      const validStatuses = ['confirmed', 'pending', 'cancelled', 'completed'];
      validStatuses.forEach(status => {
        const color = getStatusColor(status);
        expect(color).toMatch(/^text-\w+-600 bg-\w+-50$/);
      });
    });

    it('handles empty status strings', () => {
      expect(getStatusColor('')).toBe('text-gray-600 bg-gray-50');
    });

    it('validates case sensitivity in status', () => {
      expect(getStatusColor('CONFIRMED')).toBe('text-gray-600 bg-gray-50');
      expect(getStatusColor('Pending')).toBe('text-gray-600 bg-gray-50');
    });

    it('formats various date formats', () => {
      expect(formatDate('2024/01/15')).toBe('January 15, 2024');
      expect(formatDate('2024-01-15T00:00:00Z')).toBe('January 15, 2024');
    });

    it('handles month boundaries in dates', () => {
      expect(formatDate('2024-01-31')).toBe('January 31, 2024');
      expect(formatDate('2024-02-01')).toBe('February 1, 2024');
    });

    it('validates year formatting', () => {
      expect(formatDate('2025-06-15')).toBe('June 15, 2025');
      expect(formatDate('2023-12-31')).toBe('December 31, 2023');
    });

    it('handles different status color combinations', () => {
      expect(getStatusColor('confirmed')).toContain('green');
      expect(getStatusColor('pending')).toContain('yellow');
      expect(getStatusColor('cancelled')).toContain('red');
      expect(getStatusColor('completed')).toContain('blue');
    });

    it('validates date parsing edge cases', () => {
      expect(formatDate('2024-13-01')).toBe('Invalid Date');
      expect(formatDate('2024-00-01')).toBe('Invalid Date');
    });

    it('handles leap year date formatting', () => {
      expect(formatDate('2024-02-29')).toBe('February 29, 2024');
      expect(formatDate('2023-02-28')).toBe('February 28, 2023');
    });

    it('validates status color structure', () => {
      const statuses = ['confirmed', 'pending', 'cancelled', 'completed'];
      statuses.forEach(status => {
        const color = getStatusColor(status);
        expect(color).toContain('text-');
        expect(color).toContain('bg-');
      });
    });

    it('handles numeric date inputs', () => {
      const timestamp = new Date('2024-01-15').getTime();
      expect(formatDate(timestamp)).toBe('January 15, 2024');
    });

    it('validates month name formatting', () => {
      const months = [
        '2024-01-01', '2024-02-01', '2024-03-01', '2024-04-01',
        '2024-05-01', '2024-06-01', '2024-07-01', '2024-08-01',
        '2024-09-01', '2024-10-01', '2024-11-01', '2024-12-01'
      ];
      const expectedMonths = [
        'January', 'February', 'March', 'April',
        'May', 'June', 'July', 'August',
        'September', 'October', 'November', 'December'
      ];
      months.forEach((date, index) => {
        expect(formatDate(date)).toContain(expectedMonths[index]);
      });
    });

    it('handles status with special characters', () => {
      expect(getStatusColor('pending-review')).toBe('text-gray-600 bg-gray-50');
      expect(getStatusColor('confirmed!')).toBe('text-gray-600 bg-gray-50');
    });

    it('validates date consistency across timezones', () => {
      const utcDate = '2024-01-15T12:00:00Z';
      const localDate = '2024-01-15T12:00:00';
      expect(formatDate(utcDate)).toBe(formatDate(localDate));
    });

    it('handles array and object inputs gracefully', () => {
      expect(getStatusColor([])).toBe('text-gray-600 bg-gray-50');
      expect(getStatusColor({})).toBe('text-gray-600 bg-gray-50');
    });

    it('validates status color CSS classes', () => {
      const colors = ['green', 'yellow', 'red', 'blue', 'gray'];
      colors.forEach(color => {
        const statusColors = Object.values({
          confirmed: getStatusColor('confirmed'),
          pending: getStatusColor('pending'),
          cancelled: getStatusColor('cancelled'),
          completed: getStatusColor('completed'),
          unknown: getStatusColor('unknown')
        });
        expect(statusColors.some(sc => sc.includes(color))).toBe(true);
      });
    });

    it('handles boolean status inputs', () => {
      expect(getStatusColor(true)).toBe('text-gray-600 bg-gray-50');
      expect(getStatusColor(false)).toBe('text-gray-600 bg-gray-50');
    });

    it('validates date format output consistency', () => {
      const dates = ['2024-01-01', '2024-06-15', '2024-12-31'];
      dates.forEach(date => {
        expect(formatDate(date)).toMatch(/^\w+ \d{1,2}, \d{4}$/);
      });
    });

    it('handles number status inputs', () => {
      expect(getStatusColor(1)).toBe('text-gray-600 bg-gray-50');
      expect(getStatusColor(0)).toBe('text-gray-600 bg-gray-50');
    });

    it('validates status color immutability', () => {
      const color1 = getStatusColor('confirmed');
      const color2 = getStatusColor('confirmed');
      expect(color1).toBe(color2);
    });

    it('handles function status inputs', () => {
      expect(getStatusColor(() => {})).toBe('text-gray-600 bg-gray-50');
    });
  });
});