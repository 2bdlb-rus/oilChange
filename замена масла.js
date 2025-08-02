const readline = require('readline');
const moment = require('moment');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const oilTypes = {
  mineral: 250,
  semi: 300,
  hydro: 400,
  synth: 500
};

async function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, resolve);
  });
}

async function main() {
  // Ввод данных
  const calculationType = await askQuestion('Тип расчёта (пробег/моточасы): ');
  const currentKm = parseFloat(await askQuestion('Пробег (км): '));
  
  let avgSpeed = 0;
  if (calculationType === 'моточасы') {
    avgSpeed = parseFloat(await askQuestion('Средняя скорость (км/ч): '));
  }
  
  const oilType = await askQuestion('Тип масла (mineral/semi/hydro/synth): ');
  const isHeavy = (await askQuestion('Тяжёлые условия? (да/нет): ')).toLowerCase() === 'да';
  const lastDate = await askQuestion('Дата последней замены (YYYY-MM-DD): ');

  // Расчеты
  let output = '';
  let warnings = [];
  
  if (calculationType === 'моточасы') {
    const baseHours = oilTypes[oilType];
    const hoursUsed = currentKm / avgSpeed;
    const recommendedKm = baseHours * avgSpeed;
    const remainingHours = baseHours - hoursUsed;
    const remainingKm = recommendedKm - currentKm;

    output = `Интервал: ${baseHours}ч (~${recommendedKm.toFixed(2)}км), осталось: ${remainingHours.toFixed(2)}ч / ${remainingKm.toFixed(2)}км`;
    
    if (remainingHours <= 0 || remainingKm <= 0) {
      warnings.push('Пора менять масло!');
    }
  } 
  else if (calculationType === 'пробег') {
    const baseKm = isHeavy ? 10000 : 15000;
    const remainingKm = baseKm - currentKm;

    output = `Интервал: ${baseKm}км, осталось: ${remainingKm.toFixed(2)}км`;
    
    if (remainingKm <= 0) {
      warnings.push('Пора менять масло!');
    }
  }

  // Проверка по времени
  const sixMonthsAgo = moment().subtract(6, 'months');
  const lastChangeDate = moment(lastDate); 
  
  if (lastChangeDate.isSameOrBefore(sixMonthsAgo)) {
    warnings.push('Замена по сроку');
  }

  // Вывод результатов
  console.log('\nРезультат:');
  console.log(output);
  
  if (warnings.length > 0) {
    console.log('\nПредупреждения:');
    warnings.forEach(warning => console.log(`- ${warning}`));
  }

  rl.close();
}

main().catch(console.error);