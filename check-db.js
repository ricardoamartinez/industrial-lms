const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function main() {
  console.log('=== Database Check ===');
  console.log('Companies:', await p.company.count());
  console.log('Users:', await p.user.count());
  console.log('Machines:', await p.machine.count());
  console.log('Problems:', await p.problem.count());
  console.log('Solutions:', await p.solution.count());
  
  const machines = await p.machine.findMany({ select: { name: true, imageUrl: true } });
  console.log('\nMachines with images:');
  machines.forEach(m => console.log(`  - ${m.name}: ${m.imageUrl ? 'Has image' : 'NO IMAGE'}`));
  
  const solutions = await p.solution.findMany({ select: { title: true, videoUrl: true } });
  console.log('\nSolutions with videos:');
  solutions.forEach(s => console.log(`  - ${s.title}: ${s.videoUrl || 'NO VIDEO'}`));
}

main().finally(() => p.$disconnect());
