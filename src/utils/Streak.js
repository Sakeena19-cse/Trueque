const STORAGE_KEY = "truequeLearningActivityDates";

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export const recordLearningActivity = () => {
  let dates = [];

  try {
    dates = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    dates = [];
  }

  const today = getToday();

  if (!dates.includes(today)) {
    dates.push(today);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(dates));

  window.dispatchEvent(new Event("truequeStreakUpdated"));
};

export const getStreak = () => {
  let dates = [];

  try {
    dates = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    dates = [];
  }

  const uniqueDates = [...new Set(dates)].sort();

  const today = getToday();

  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);

  const yesterday = [
    yesterdayDate.getFullYear(),
    String(yesterdayDate.getMonth() + 1).padStart(2, "0"),
    String(yesterdayDate.getDate()).padStart(2, "0"),
  ].join("-");

  if (!uniqueDates.includes(today) && !uniqueDates.includes(yesterday)) {
    return 0;
  }

  let streak = 0;
  let currentDate = new Date(
    uniqueDates.includes(today) ? today : yesterday
  );

  while (true) {
    const formatted = [
      currentDate.getFullYear(),
      String(currentDate.getMonth() + 1).padStart(2, "0"),
      String(currentDate.getDate()).padStart(2, "0"),
    ].join("-");

    if (!uniqueDates.includes(formatted)) break;

    streak++;
    currentDate.setDate(currentDate.getDate() - 1);
  }

  return streak;
};