import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // Clear existing data in correct order (respecting foreign keys)
  await prisma.notification.deleteMany();
  await prisma.userCertification.deleteMany();
  await prisma.certification.deleteMany();
  await prisma.bookmark.deleteMany();
  await prisma.machineFollow.deleteMany();
  await prisma.trainingProgress.deleteMany();
  await prisma.solutionVote.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.solution.deleteMany();
  await prisma.problem.deleteMany();
  await prisma.machine.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();
  await prisma.company.deleteMany();

  // Create a demo company
  const company = await prisma.company.create({
    data: {
      name: 'Industrial Manufacturing Co.',
      slug: 'industrial-mfg',
    },
  });

  // Create demo users
  const passwordHash = await bcrypt.hash('demo123', 10);

  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@industrial-mfg.com',
      passwordHash,
      name: 'Admin User',
      role: 'ADMIN',
      companyId: company.id,
    },
  });

  const techUser = await prisma.user.create({
    data: {
      email: 'tech@industrial-mfg.com',
      passwordHash,
      name: 'Tech Smith',
      role: 'USER',
      companyId: company.id,
    },
  });

  // Create machines
  const haasVF2 = await prisma.machine.create({
    data: {
      name: 'Haas VF-2 Vertical Mill',
      description: '3-axis vertical machining center with 30x16x20 inch travels. Commonly used for precision milling operations.',
      manufacturer: 'Haas Automation',
      model: 'VF-2',
      serialNumber: 'VF2-2024-001',
      location: 'Building A - CNC Bay 1',
      status: 'operational',
      imageUrl: 'https://www.haascnc.com/content/dam/haascnc/en/machines/vertical-mills/vf-series/vf-2/VF-2_front_wide.jpg',
      companyId: company.id,
    },
  });

  const mazakLathE = await prisma.machine.create({
    data: {
      name: 'Mazak Quick Turn 250M',
      description: 'CNC turning center with milling capability and live tooling for complex turned parts.',
      manufacturer: 'Mazak',
      model: 'QT-250M',
      serialNumber: 'QT250M-2023-042',
      location: 'Building A - Lathe Bay 2',
      status: 'operational',
      imageUrl: 'https://www.mazakusa.com/siteassets/machines/turning-centers/quick-turn/quick-turn-250m-sl/qt250m.png',
      companyId: company.id,
    },
  });

  const wireEDM = await prisma.machine.create({
    data: {
      name: 'Fanuc Robocut Wire EDM',
      description: 'Wire EDM with automatic wire threading for cutting hardened materials and complex shapes.',
      manufacturer: 'Fanuc',
      model: 'α-C600iB',
      serialNumber: 'EDM-2022-015',
      location: 'Building B - EDM Room',
      status: 'operational',
      imageUrl: 'https://www.fanuc.eu/~/media/images/products/wire-edm/robocut-alpha-c-series/robocut-alpha-c600ib.png',
      companyId: company.id,
    },
  });

  const injectionMolder = await prisma.machine.create({
    data: {
      name: 'Engel Victory 330/80',
      description: 'Hydraulic injection molding machine with 80-ton clamping force for plastic part production.',
      manufacturer: 'ENGEL',
      model: 'Victory 330/80',
      serialNumber: 'ENG-2021-007',
      location: 'Building C - Molding Area',
      status: 'maintenance',
      imageUrl: 'https://www.engelglobal.com/fileadmin/_processed_/8/5/csm_ENGEL_victory_01_9f4e5f5c7b.jpg',
      companyId: company.id,
    },
  });

  const surfaceGrinder = await prisma.machine.create({
    data: {
      name: 'Okamoto ACC-618 DX',
      description: 'Precision surface grinder with 6x18 inch table for flat surface finishing.',
      manufacturer: 'Okamoto',
      model: 'ACC-618 DX',
      serialNumber: 'OKA-2020-033',
      location: 'Building A - Grinding Bay',
      status: 'operational',
      imageUrl: 'https://www.okamoto.co.jp/english/images/products/grinder/acc-618dx.jpg',
      companyId: company.id,
    },
  });

  const fanucRobot = await prisma.machine.create({
    data: {
      name: 'FANUC R-2000iC/165F',
      description: '6-axis industrial robot with 165kg payload for material handling and welding operations.',
      manufacturer: 'FANUC',
      model: 'R-2000iC/165F',
      serialNumber: 'FAN-2023-088',
      location: 'Building D - Robot Cell 1',
      status: 'operational',
      imageUrl: 'https://www.fanuc.eu/~/media/images/products/robots/r-2000/r-2000ic-165f.png',
      companyId: company.id,
    },
  });

  // Create problems and solutions with REAL YouTube video IDs

  // ============ HAAS VF-2 PROBLEMS ============
  const haasServoError = await prisma.problem.create({
    data: {
      title: 'Alarm 103 - X Servo Error Too Large',
      description: 'Machine throws Alarm 103 on X axis during rapid moves. Servo error exceeds position tolerance. May indicate motor, encoder, or amplifier issues.',
      severity: 'high',
      status: 'resolved',
      machineId: haasVF2.id,
      imageUrl: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800',
    },
  });

  await prisma.solution.create({
    data: {
      title: 'Servo Amplifier Troubleshooting - Official Haas Guide',
      description: 'Official Haas service video covering servo amplifier diagnostics and replacement procedures. Covers how to identify faulty amplifiers and proper swap techniques.',
      videoUrl: 'https://www.youtube.com/watch?v=atIc5zAwRTs',
      problemId: haasServoError.id,
      createdById: adminUser.id,
    },
  });

  await prisma.solution.create({
    data: {
      title: 'Alarm 103 X Servo Error Diagnosis Walkthrough',
      description: 'Step-by-step diagnosis and resolution of Haas Alarm 103 servo error. Covers axis motor testing, encoder checks, and cable inspection.',
      videoUrl: 'https://www.youtube.com/watch?v=Vkd-8X3t9WI',
      problemId: haasServoError.id,
      createdById: techUser.id,
    },
  });

  const haasEncoderFault = await prisma.problem.create({
    data: {
      title: 'Serial Encoder Fault - Intermittent Alarms',
      description: 'Intermittent encoder faults appearing during operation. Machine loses position tracking randomly. Possible wiring or encoder head issues.',
      severity: 'medium',
      status: 'resolved',
      machineId: haasVF2.id,
    },
  });

  await prisma.solution.create({
    data: {
      title: 'Diagnosing Serial Encoder Faults - Haas Service',
      description: 'How to diagnose and resolve serial encoder faults on Haas machines. Covers wiring checks, connector inspection, and encoder replacement procedures.',
      videoUrl: 'https://www.youtube.com/watch?v=im4wud-KfYA',
      problemId: haasEncoderFault.id,
      createdById: adminUser.id,
    },
  });

  const haasToolChanger = await prisma.problem.create({
    data: {
      title: 'SMTC Tool Changer Not Indexing',
      description: 'Side mount tool changer fails to index to the correct pocket. Carousel stops at wrong position or overshoots target.',
      severity: 'medium',
      status: 'open',
      machineId: haasVF2.id,
    },
  });

  await prisma.solution.create({
    data: {
      title: 'SMTC Loading and Unloading Procedures',
      description: 'Proper procedures for loading and unloading tools in the Haas side-mount tool changer system. Includes alignment checks and troubleshooting tips.',
      videoUrl: 'https://www.youtube.com/watch?v=-kiDmQWu6wo',
      problemId: haasToolChanger.id,
      createdById: techUser.id,
    },
  });

  // ============ MAZAK LATHE PROBLEMS ============
  const mazakChuckProblem = await prisma.problem.create({
    data: {
      title: 'Soft Jaws Not Gripping Properly',
      description: 'Parts slipping in chuck during turning operations. Soft jaws not making full contact with workpiece. Possible need to re-bore jaws.',
      severity: 'medium',
      status: 'resolved',
      machineId: mazakLathE.id,
    },
  });

  await prisma.solution.create({
    data: {
      title: 'Boring Soft Jaws on Mazak CNC Lathe',
      description: 'Complete tutorial on boring soft jaws for optimal workpiece holding on Mazak turning centers. Shows proper setup and boring procedure.',
      videoUrl: 'https://www.youtube.com/watch?v=ns4G0AkHBXY',
      problemId: mazakChuckProblem.id,
      createdById: adminUser.id,
    },
  });

  await prisma.solution.create({
    data: {
      title: 'How to Properly Cut Lathe Soft Jaws',
      description: 'Official Haas guide on cutting soft jaws - principles apply to all CNC lathes including Mazak. Covers clamping force and jaw geometry.',
      videoUrl: 'https://www.youtube.com/watch?v=dRMm9P9XdbY',
      problemId: mazakChuckProblem.id,
      createdById: techUser.id,
    },
  });

  const mazakChuckBasics = await prisma.problem.create({
    data: {
      title: 'Chuck and Jaw Setup for New Operators',
      description: 'Training needed for new operators on proper chuck and jaw setup procedures. Need standardized training material.',
      severity: 'low',
      status: 'resolved',
      machineId: mazakLathE.id,
    },
  });

  await prisma.solution.create({
    data: {
      title: 'Mazak Mazatrol Chuck and Jaws Basics',
      description: 'Introduction to chuck and jaw setup in Mazatrol programming. Covers jaw selection, basic setup, and common mistakes to avoid.',
      videoUrl: 'https://www.youtube.com/watch?v=hoGUFnVzkAo',
      problemId: mazakChuckBasics.id,
      createdById: adminUser.id,
    },
  });

  // ============ WIRE EDM PROBLEMS ============
  const edmWireBreak = await prisma.problem.create({
    data: {
      title: 'Frequent Wire Breakage During Cutting',
      description: 'Wire breaks frequently during cutting operations, especially on thick materials. Need to optimize cutting parameters and check wire condition.',
      severity: 'high',
      status: 'in_progress',
      machineId: wireEDM.id,
    },
  });

  await prisma.solution.create({
    data: {
      title: 'How Wire EDM Actually Cuts Metal - Learn To Burn',
      description: 'Deep dive into the science behind wire EDM cutting including spark gap, water pressure, and wire feed. Understanding the process helps prevent wire breaks.',
      videoUrl: 'https://www.youtube.com/watch?v=UioZLWt-1vs',
      problemId: edmWireBreak.id,
      createdById: adminUser.id,
    },
  });

  await prisma.solution.create({
    data: {
      title: 'Wire EDM Machines - What They Do and How They Work',
      description: 'Complete overview of wire EDM technology, applications, and operational principles. Good foundation for troubleshooting.',
      videoUrl: 'https://www.youtube.com/watch?v=-iyylnGfVE8',
      problemId: edmWireBreak.id,
      createdById: techUser.id,
    },
  });

  const edmSetup = await prisma.problem.create({
    data: {
      title: 'New EDM Setup and Commissioning',
      description: 'Need comprehensive documentation and training for commissioning the new wire EDM and getting first parts cut.',
      severity: 'medium',
      status: 'resolved',
      machineId: wireEDM.id,
    },
  });

  await prisma.solution.create({
    data: {
      title: 'Commissioning and Troubleshooting Wire EDM',
      description: 'Comprehensive commissioning guide covering setup, troubleshooting, and first cuts on wire EDM. 47-minute detailed walkthrough.',
      videoUrl: 'https://www.youtube.com/watch?v=eAosmwlb-D8',
      problemId: edmSetup.id,
      createdById: adminUser.id,
    },
  });

  const edmBasics = await prisma.problem.create({
    data: {
      title: 'Wire EDM Process Overview Needed',
      description: 'New team members need fundamental understanding of how wire EDM works before operating equipment.',
      severity: 'low',
      status: 'resolved',
      machineId: wireEDM.id,
    },
  });

  await prisma.solution.create({
    data: {
      title: 'How Wire EDM Works - Fundamentals',
      description: 'Basic introduction to wire EDM process including spark erosion principles and machine operation. Essential viewing for new operators.',
      videoUrl: 'https://www.youtube.com/watch?v=pBueWfzb7P0',
      problemId: edmBasics.id,
      createdById: techUser.id,
    },
  });

  // ============ INJECTION MOLDING PROBLEMS ============
  const shortShots = await prisma.problem.create({
    data: {
      title: 'Short Shots - Parts Not Filling Completely',
      description: 'Injection molded parts coming out incomplete. Cavities not filling fully. Need to diagnose root cause - could be temperature, pressure, or venting.',
      severity: 'critical',
      status: 'in_progress',
      machineId: injectionMolder.id,
    },
  });

  await prisma.solution.create({
    data: {
      title: 'Troubleshooting Short Shots - RJG Guide',
      description: 'RJG guide to diagnosing and fixing short shots. Covers fill analysis, pressure profiling, and root cause determination.',
      videoUrl: 'https://www.youtube.com/watch?v=FbTQzEklqCw',
      problemId: shortShots.id,
      createdById: adminUser.id,
    },
  });

  await prisma.solution.create({
    data: {
      title: 'Short Shots - Causes and Solutions (ENGEL)',
      description: 'ENGEL official video covering short shot causes and iQ weight control solutions. Includes software-based monitoring.',
      videoUrl: 'https://www.youtube.com/watch?v=6TPd_YDhzSg',
      problemId: shortShots.id,
      createdById: techUser.id,
    },
  });

  await prisma.solution.create({
    data: {
      title: 'Injection Molding - How To Fix Short Shots',
      description: 'Paulson Training excerpt on identifying and resolving short shot defects. Quick overview of key parameters.',
      videoUrl: 'https://www.youtube.com/watch?v=CIJW6LzeyUg',
      problemId: shortShots.id,
      createdById: techUser.id,
    },
  });

  const flashDefects = await prisma.problem.create({
    data: {
      title: 'Flash on Parting Line',
      description: 'Excess material (flash) appearing on parting line of molded parts. Possible causes include clamping pressure, worn mold, or excessive injection pressure.',
      severity: 'high',
      status: 'resolved',
      machineId: injectionMolder.id,
    },
  });

  await prisma.solution.create({
    data: {
      title: 'What Actually Causes Flash in Injection Molded Parts',
      description: 'RJG deep dive into flash causes - covers clamping pressure, injection pressure, mold condition factors, and testing procedures.',
      videoUrl: 'https://www.youtube.com/watch?v=sCSap1VKiiY',
      problemId: flashDefects.id,
      createdById: adminUser.id,
    },
  });

  const moldingDefects = await prisma.problem.create({
    data: {
      title: 'Multiple Defects - Training Needed',
      description: 'Team needs comprehensive training on identifying and troubleshooting common injection molding defects.',
      severity: 'medium',
      status: 'resolved',
      machineId: injectionMolder.id,
    },
  });

  await prisma.solution.create({
    data: {
      title: '5 Common Injection Molding Defects & How to Fix Them',
      description: 'Orange Plastics Academy guide covering sink marks, flow lines, short shots, burn marks, and warping. Great training overview.',
      videoUrl: 'https://www.youtube.com/watch?v=m0Px-5UDmmE',
      problemId: moldingDefects.id,
      createdById: adminUser.id,
    },
  });

  await prisma.solution.create({
    data: {
      title: 'Common Injection Molding Defects and Solutions',
      description: 'Overview of common defects including flash, sink marks, warpage, and troubleshooting approaches from Crescent Industries.',
      videoUrl: 'https://www.youtube.com/watch?v=iwvmbG5VeDo',
      problemId: moldingDefects.id,
      createdById: techUser.id,
    },
  });

  await prisma.solution.create({
    data: {
      title: 'Injection Moulding Defects and How to Fix Them',
      description: 'Essentra Components guide covering flash, moisture defects, and part distortion. Practical shop floor approach.',
      videoUrl: 'https://www.youtube.com/watch?v=sVfw0vPylAA',
      problemId: moldingDefects.id,
      createdById: techUser.id,
    },
  });

  // ============ SURFACE GRINDER PROBLEMS ============
  const grindingSetup = await prisma.problem.create({
    data: {
      title: 'New Operator Surface Grinder Training',
      description: 'Need training materials for new operators on surface grinder setup, wheel selection, and basic operation.',
      severity: 'low',
      status: 'resolved',
      machineId: surfaceGrinder.id,
    },
  });

  await prisma.solution.create({
    data: {
      title: 'Surface Grinding Basics - Getting Started',
      description: 'Introduction to surface grinding including wheel selection, dressing, and basic operation techniques.',
      videoUrl: 'https://www.youtube.com/watch?v=7tN_uGHNknM',
      problemId: grindingSetup.id,
      createdById: adminUser.id,
    },
  });

  await prisma.solution.create({
    data: {
      title: 'Surface Grinder Setup and Operation Tips',
      description: 'Tips and techniques for achieving precision flat surfaces on manual surface grinders.',
      videoUrl: 'https://www.youtube.com/watch?v=npybvhWYklc',
      problemId: grindingSetup.id,
      createdById: techUser.id,
    },
  });

  const wheelDressing = await prisma.problem.create({
    data: {
      title: 'Poor Surface Finish - Wheel Needs Dressing',
      description: 'Surface finish quality has degraded. Grinding wheel likely loaded or glazed. Needs proper dressing procedure.',
      severity: 'medium',
      status: 'resolved',
      machineId: surfaceGrinder.id,
    },
  });

  await prisma.solution.create({
    data: {
      title: 'How to Dress a Grinding Wheel Properly',
      description: 'Proper wheel dressing techniques for surface grinders to maintain accuracy and surface finish quality.',
      videoUrl: 'https://www.youtube.com/watch?v=eYmd6kpsfwg',
      problemId: wheelDressing.id,
      createdById: adminUser.id,
    },
  });

  // ============ FANUC ROBOT PROBLEMS ============
  const robotProgramming = await prisma.problem.create({
    data: {
      title: 'Basic Robot Programming Training',
      description: 'New operators need training on FANUC teach pendant programming and basic motion commands.',
      severity: 'medium',
      status: 'in_progress',
      machineId: fanucRobot.id,
    },
  });

  await prisma.solution.create({
    data: {
      title: 'FANUC Robot Programming Basics',
      description: 'Introduction to FANUC teach pendant programming including basic motion commands and program structure.',
      videoUrl: 'https://www.youtube.com/watch?v=ICo7EqXJ4xo',
      problemId: robotProgramming.id,
      createdById: adminUser.id,
    },
  });

  const robotPositions = await prisma.problem.create({
    data: {
      title: 'Position Register Usage Questions',
      description: 'Team needs guidance on using position registers effectively for flexible programming and path optimization.',
      severity: 'low',
      status: 'open',
      machineId: fanucRobot.id,
    },
  });

  await prisma.solution.create({
    data: {
      title: 'FANUC Robot Position Register Programming',
      description: 'Using position registers for flexible robot programming and path optimization. Covers PR vs P registers.',
      videoUrl: 'https://www.youtube.com/watch?v=V1QlBsXahBM',
      problemId: robotPositions.id,
      createdById: adminUser.id,
    },
  });

  // Create a certification
  await prisma.certification.create({
    data: {
      name: 'CNC Mill Operator Level 1',
      description: 'Basic certification for CNC vertical mill operation including safety, setup, and basic troubleshooting.',
      icon: '🔧',
      requirements: JSON.stringify({
        machineIds: [haasVF2.id],
        minScore: 80,
        solutionCount: 3,
      }),
      companyId: company.id,
    },
  });

  await prisma.certification.create({
    data: {
      name: 'Injection Molding Technician',
      description: 'Certification for injection molding machine operation and defect troubleshooting.',
      icon: '🏭',
      requirements: JSON.stringify({
        machineIds: [injectionMolder.id],
        minScore: 85,
        solutionCount: 5,
      }),
      companyId: company.id,
    },
  });

  console.log('Seed completed successfully!');
  console.log(`Created ${await prisma.company.count()} companies`);
  console.log(`Created ${await prisma.user.count()} users`);
  console.log(`Created ${await prisma.machine.count()} machines`);
  console.log(`Created ${await prisma.problem.count()} problems`);
  console.log(`Created ${await prisma.solution.count()} solutions`);
  console.log(`Created ${await prisma.certification.count()} certifications`);
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
