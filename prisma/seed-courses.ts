import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Quiz Question Types
interface QuizQuestion {
  id: string;
  type: 'multiple_choice' | 'true_false';
  question: string;
  options?: string[];
  correctAnswer: number | boolean;
  explanation?: string;
}

async function seedCourses() {
  console.log('Seeding LMS courses...');

  // Get a user to be the instructor reference
  const adminUser = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
  if (!adminUser) {
    console.log('No admin user found. Run main seed first.');
    return;
  }

  // ============================================================================
  // COURSE 1: CNC Machine Safety Fundamentals
  // ============================================================================
  const cncSafetyCourse = await prisma.course.create({
    data: {
      title: 'CNC Machine Safety Fundamentals',
      description: 'Master the essential safety protocols for operating CNC machines. This comprehensive course covers personal protective equipment, machine-specific hazards, emergency procedures, and industry best practices. Required training for all CNC operators.',
      thumbnail: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800&q=80',
      duration: 180, // 3 hours total
      difficulty: 'beginner',
      instructor: 'Marcus Chen, Safety Engineer',
      published: true,
    },
  });

  // Module 1: Introduction to CNC Safety
  const cncModule1 = await prisma.courseModule.create({
    data: {
      courseId: cncSafetyCourse.id,
      order: 1,
      title: 'Introduction to CNC Safety',
      description: 'Understanding the fundamentals of CNC safety and why it matters',
    },
  });

  await prisma.moduleLesson.createMany({
    data: [
      {
        moduleId: cncModule1.id,
        order: 1,
        title: 'Why CNC Safety Matters',
        content: `# Why CNC Safety Matters

CNC (Computer Numerical Control) machines are powerful tools that have revolutionized manufacturing. However, their power comes with significant risks that every operator must understand.

## The Statistics

- Over 18,000 amputations occur annually in US manufacturing
- CNC-related injuries account for approximately 12% of machine shop incidents
- Most accidents are preventable through proper training and procedures

## Common CNC Hazards

### Mechanical Hazards
- **Rotating parts**: Spindles can rotate at speeds up to 24,000 RPM
- **Moving tables**: Rapid movements can cause crushing injuries
- **Flying debris**: Chips and broken tools become projectiles

### Other Hazards
- **Electrical**: High-voltage components
- **Chemical**: Cutting fluids and coolants
- **Noise**: Prolonged exposure causes hearing damage
- **Heat**: Hot chips and workpieces

## Your Responsibility

As a CNC operator, you are the last line of defense against accidents. No safety system can replace your attention and adherence to proper procedures.

> "Safety is not a gadget but a state of mind." - Eleanor Everet`,
        videoUrl: 'https://www.youtube.com/watch?v=atIc5zAwRTs',
        duration: 8,
      },
      {
        moduleId: cncModule1.id,
        order: 2,
        title: 'Understanding Machine Zones',
        content: `# Understanding Machine Zones

Every CNC machine has specific zones that present different levels of risk. Learning to identify and respect these zones is fundamental to safe operation.

## The Three Zone Model

### 1. Red Zone (Danger Zone)
The area where the cutting action occurs:
- Inside the machine enclosure
- Spindle and tool area
- Workholding zone
- **Never enter during operation**

### 2. Yellow Zone (Caution Zone)
Areas with automated movement:
- Chip conveyors
- Tool changers
- Pallet systems
- **Limited access, specific procedures required**

### 3. Green Zone (Safe Zone)
Normal operator positions:
- Control panel area
- Material staging
- Inspection areas
- **Standard PPE still required**

## Zone Identification

Modern CNC machines use:
- Physical barriers (guards, doors)
- Light curtains
- Interlock switches
- Warning labels and signs

## Key Principle

**Never assume a machine has stopped.** Always verify:
1. Spindle has completely stopped
2. All axes are stationary
3. Control shows "ready" state
4. Interlocks are properly engaged`,
        videoUrl: 'https://www.youtube.com/watch?v=Vkd-8X3t9WI',
        duration: 10,
      },
      {
        moduleId: cncModule1.id,
        order: 3,
        title: 'OSHA Regulations Overview',
        content: `# OSHA Regulations for CNC Operations

The Occupational Safety and Health Administration (OSHA) sets the minimum standards for workplace safety. Understanding these regulations protects both you and your employer.

## Key OSHA Standards for CNC Operations

### 29 CFR 1910.212 - Machine Guarding
- All machines must have guards on points of operation
- Guards must prevent operator contact with hazardous areas
- Guards must be secured and not easily removed

### 29 CFR 1910.147 - Lockout/Tagout (LOTO)
- Energy sources must be isolated before maintenance
- Specific procedures for each machine
- Training and documentation required

### 29 CFR 1910.134 - Respiratory Protection
- Required when coolant mist exceeds exposure limits
- Proper fit testing and training
- Medical evaluation requirements

### 29 CFR 1910.95 - Occupational Noise Exposure
- Hearing protection required above 85 dB TWA
- Annual audiometric testing
- Engineering controls preferred

## Employer Responsibilities
- Provide safe equipment
- Establish safety procedures
- Train employees
- Maintain records

## Employee Responsibilities
- Follow safety rules
- Use provided PPE
- Report hazards
- Participate in training

## Documentation Requirements
- Training records
- Incident reports
- Equipment inspections
- LOTO procedures`,
        duration: 12,
      },
    ],
  });

  // Quiz for Module 1
  const cncQuiz1Questions: QuizQuestion[] = [
    {
      id: '1',
      type: 'multiple_choice',
      question: 'What is the "Red Zone" on a CNC machine?',
      options: [
        'The control panel area',
        'The area where cutting action occurs',
        'The material staging area',
        'The chip disposal area',
      ],
      correctAnswer: 1,
      explanation: 'The Red Zone is the danger zone where cutting action occurs - inside the machine enclosure, spindle area, and workholding zone.',
    },
    {
      id: '2',
      type: 'true_false',
      question: 'OSHA regulation 29 CFR 1910.147 covers machine guarding requirements.',
      correctAnswer: false,
      explanation: '29 CFR 1910.147 covers Lockout/Tagout (LOTO) procedures. Machine guarding is covered by 29 CFR 1910.212.',
    },
    {
      id: '3',
      type: 'multiple_choice',
      question: 'How many amputations occur annually in US manufacturing?',
      options: [
        'About 5,000',
        'About 10,000',
        'Over 18,000',
        'About 25,000',
      ],
      correctAnswer: 2,
      explanation: 'Over 18,000 amputations occur annually in US manufacturing, highlighting the critical importance of safety protocols.',
    },
    {
      id: '4',
      type: 'multiple_choice',
      question: 'Before entering a CNC machine enclosure, you must verify:',
      options: [
        'Only that the spindle has stopped',
        'Only that the door is open',
        'Spindle stopped, axes stationary, control ready, interlocks engaged',
        'That your supervisor is present',
      ],
      correctAnswer: 2,
      explanation: 'You must verify all four conditions: spindle stopped, all axes stationary, control shows ready state, and interlocks properly engaged.',
    },
    {
      id: '5',
      type: 'true_false',
      question: 'Hearing protection is required when noise levels exceed 85 dB TWA.',
      correctAnswer: true,
      explanation: 'Per OSHA 29 CFR 1910.95, hearing protection is required when the Time Weighted Average exceeds 85 decibels.',
    },
  ];

  await prisma.quiz.create({
    data: {
      moduleId: cncModule1.id,
      title: 'CNC Safety Fundamentals Quiz',
      description: 'Test your understanding of basic CNC safety concepts and OSHA regulations.',
      questions: JSON.stringify(cncQuiz1Questions),
      passingScore: 80,
      timeLimit: 15,
    },
  });

  // Module 2: Personal Protective Equipment
  const cncModule2 = await prisma.courseModule.create({
    data: {
      courseId: cncSafetyCourse.id,
      order: 2,
      title: 'Personal Protective Equipment (PPE)',
      description: 'Essential protective equipment and proper usage for CNC operations',
    },
  });

  await prisma.moduleLesson.createMany({
    data: [
      {
        moduleId: cncModule2.id,
        order: 1,
        title: 'Eye and Face Protection',
        content: `# Eye and Face Protection

Your eyes are irreplaceable. Proper eye protection is the most critical PPE in any machine shop.

## Types of Eye Protection

### Safety Glasses (Minimum Standard)
- Required at all times in shop areas
- Must meet ANSI Z87.1 standard
- Side shields required for machine work
- Prescription safety glasses available

### Safety Goggles
- Required for:
  - Grinding operations
  - High-pressure coolant
  - Chemical handling
- Provides seal against face
- Choose anti-fog versions

### Face Shields
- Used IN ADDITION to safety glasses
- Required for:
  - Heavy grinding
  - Turning large diameter stock
  - Potential for large flying debris
- Must also meet ANSI Z87.1

## Common Eye Injuries in Machine Shops

1. **Metal chips** - Most common, often hot
2. **Coolant splash** - Can cause chemical burns
3. **Grinding sparks** - Hot metal particles
4. **Flying debris** - From tool breakage

## Inspection and Care

Daily checks:
- Scratches or cracks (replace immediately)
- Loose or damaged frames
- Clean lenses (use proper cleaning solution)
- Proper fit

## Special Considerations

- **Contact lenses**: Allowed but safety glasses still required
- **Prescription glasses**: Must be ANSI Z87.1 rated or wear over-glasses
- **Tinted lenses**: Only outdoors unless specifically rated`,
        videoUrl: 'https://www.youtube.com/watch?v=im4wud-KfYA',
        duration: 8,
      },
      {
        moduleId: cncModule2.id,
        order: 2,
        title: 'Proper Work Clothing',
        content: `# Proper Work Clothing for CNC Operations

What you wear can be the difference between a close call and a serious injury. Entanglement hazards are among the most dangerous in machine shops.

## The Golden Rules

### What NOT to Wear
❌ Loose clothing (baggy shirts, untucked shirts)
❌ Ties, scarves, or loose neckwear
❌ Jewelry (rings, watches, bracelets, necklaces)
❌ Gloves while machine is running (except specific tasks)
❌ Long sleeves that can catch
❌ Open-toed shoes or sandals

### What TO Wear
✅ Close-fitting clothing
✅ Shirts tucked in
✅ Long hair tied back and contained
✅ Steel-toed safety shoes (ASTM F2413)
✅ Short sleeves or sleeves buttoned at wrist

## Why No Gloves at the Spindle?

This is counterintuitive but critical:
- Rotating spindles grab fabric instantly
- Your hand will follow into the machine
- Gloves eliminate the "slip away" chance
- Bare hands get minor cuts; gloves cause amputations

### When Gloves ARE Appropriate
- Handling raw stock (cut hazards)
- Loading/unloading heavy parts
- Handling hot workpieces (after operation)
- Chemical handling

## Steel-Toed Footwear

Requirements:
- ASTM F2413 rated
- Slip-resistant sole
- Closed toe and heel
- Proper fit (not loose)

Consider metatarsal guards for heavy lifting operations.`,
        duration: 10,
      },
      {
        moduleId: cncModule2.id,
        order: 3,
        title: 'Hearing Protection',
        content: `# Hearing Protection in CNC Environments

Noise-induced hearing loss is permanent and irreversible. CNC machines regularly produce noise levels that require protection.

## Understanding Noise Levels

| Source | Typical dB Level |
|--------|-----------------|
| Normal conversation | 60 dB |
| CNC mill (roughing) | 80-95 dB |
| Multiple machines | 85-100 dB |
| Grinding | 90-105 dB |
| High-speed spindle | 85-95 dB |

## OSHA Requirements

- Action level: 85 dB TWA (8-hour average)
- Permissible limit: 90 dB TWA
- Above 85 dB:
  - Hearing protection required
  - Annual audiometric testing
  - Training program participation

## Types of Hearing Protection

### Foam Earplugs
- NRR (Noise Reduction Rating): 25-33 dB
- Single use recommended
- Must be inserted properly
- Most common choice

### Reusable Earplugs
- NRR: 20-27 dB
- Must be cleaned regularly
- More comfortable for extended wear
- Better for communication

### Earmuffs
- NRR: 20-30 dB
- Easy on/off
- Can be combined with earplugs
- May be uncomfortable in heat

## Proper Insertion Technique (Foam Plugs)

1. Roll plug into tight cylinder
2. Reach over head, pull ear up and back
3. Insert plug deeply
4. Hold for 20-30 seconds while expanding
5. Test seal - voices should be muffled`,
        duration: 8,
      },
    ],
  });

  const cncQuiz2Questions: QuizQuestion[] = [
    {
      id: '1',
      type: 'multiple_choice',
      question: 'Safety glasses for machine shop work must meet which standard?',
      options: [
        'ASTM F2413',
        'ANSI Z87.1',
        'ISO 9001',
        'OSHA 1910',
      ],
      correctAnswer: 1,
      explanation: 'Safety glasses must meet ANSI Z87.1 standard. ASTM F2413 is for safety footwear.',
    },
    {
      id: '2',
      type: 'true_false',
      question: 'Gloves should always be worn when working near a rotating spindle for hand protection.',
      correctAnswer: false,
      explanation: 'NEVER wear gloves near rotating machinery. Gloves can get caught and pull your hand into the machine, causing severe injury or amputation.',
    },
    {
      id: '3',
      type: 'multiple_choice',
      question: 'At what noise level does OSHA require hearing protection?',
      options: [
        '70 dB TWA',
        '80 dB TWA',
        '85 dB TWA',
        '90 dB TWA',
      ],
      correctAnswer: 2,
      explanation: 'OSHA requires hearing protection at 85 dB TWA (Time Weighted Average over 8 hours).',
    },
    {
      id: '4',
      type: 'multiple_choice',
      question: 'Which is NOT appropriate to wear in a CNC shop?',
      options: [
        'Steel-toed boots',
        'Safety glasses with side shields',
        'A wedding ring',
        'Close-fitting shirt',
      ],
      correctAnswer: 2,
      explanation: 'Jewelry including rings should not be worn as they can catch on machinery or conduct electricity.',
    },
    {
      id: '5',
      type: 'true_false',
      question: 'Face shields should be worn instead of safety glasses for heavy grinding operations.',
      correctAnswer: false,
      explanation: 'Face shields should be worn IN ADDITION TO safety glasses, not instead of them.',
    },
  ];

  await prisma.quiz.create({
    data: {
      moduleId: cncModule2.id,
      title: 'PPE Knowledge Check',
      description: 'Verify your understanding of required personal protective equipment.',
      questions: JSON.stringify(cncQuiz2Questions),
      passingScore: 80,
      timeLimit: 10,
    },
  });

  // Module 3: Machine-Specific Hazards
  const cncModule3 = await prisma.courseModule.create({
    data: {
      courseId: cncSafetyCourse.id,
      order: 3,
      title: 'Machine-Specific Hazards',
      description: 'Identifying and avoiding hazards specific to different CNC machine types',
    },
  });

  await prisma.moduleLesson.createMany({
    data: [
      {
        moduleId: cncModule3.id,
        order: 1,
        title: 'CNC Mill Hazards',
        content: `# CNC Mill Hazards

Vertical and horizontal CNC mills present unique hazards that operators must understand and respect.

## Primary Hazards

### 1. Spindle and Rotating Tools
- **Speed**: Up to 24,000 RPM
- **Cutting forces**: Can grab and pull material in
- **Tool breakage**: Creates projectiles
- **Never reach near a running spindle**

### 2. Table Movement
- Rapid rates up to 1,000 IPM (inches per minute)
- Crushing hazard between table and fixture
- Unexpected movement during tool changes
- Keep hands clear during any automatic cycle

### 3. Workholding Failure
- Improperly secured parts become projectiles
- Vise or fixture failure under cutting forces
- Always verify clamping before starting

### 4. Coolant Hazards
- Mist inhalation (respiratory irritation)
- Slip hazards on floor
- Skin irritation from prolonged contact
- Eye splash

## Safe Operating Procedures

1. **Before Starting**
   - Verify workholding security
   - Check tool lengths and offsets
   - Ensure doors/guards are closed
   - Review program at reduced speed first

2. **During Operation**
   - Never open doors during spindle rotation
   - Keep hands away from chip stream
   - Monitor for unusual sounds or vibrations
   - Stay at the machine during critical operations

3. **After Completion**
   - Wait for full spindle stop
   - Allow chips and coolant to drain
   - Use brush/air, not hands, for chip removal
   - Report any unusual conditions`,
        videoUrl: 'https://www.youtube.com/watch?v=RQWjw8Jv0xc',
        duration: 12,
      },
      {
        moduleId: cncModule3.id,
        order: 2,
        title: 'CNC Lathe Hazards',
        content: `# CNC Lathe Hazards

CNC lathes present some of the most serious hazards in any machine shop due to the combination of high-speed rotation and long workpieces.

## Critical Hazards

### 1. Rotating Workpiece
- The workpiece itself rotates (unlike mills)
- Bar stock can whip if extending from chuck
- Surface speed is very high at large diameters
- **Entanglement risk is extreme**

### 2. Chuck and Jaws
- High clamping forces (crush hazard)
- Jaws can loosen during operation
- Never adjust chuck with spindle running
- Verify jaw security before each cycle

### 3. Bar Feeders and Bar Stock
- Long bars rotate at high speed
- Whipping action if unsupported
- Keep bar feeder doors closed
- Never stand in line with rotating bar

### 4. Chips
- Long, stringy chips are common
- Hot and sharp
- Can wrap around parts or spindle
- **Never grab chips by hand**

## The Turret Hazard

The tool turret presents unique risks:
- Indexing motion can crush fingers
- Tools protrude at various angles
- Collisions cause tool breakage
- Keep hands clear during indexing

## Lathe-Specific PPE Considerations

- **No long sleeves** (extreme entanglement risk)
- **No loose clothing** at all
- **Hair must be fully contained**
- Consider chip guards/deflectors

## Critical Rules for Lathe Operations

1. Never wear gloves while machine is running
2. Never attempt to stop rotation by hand
3. Never measure while workpiece is rotating
4. Always verify bar stock is secure before starting
5. Use chip breakers when possible`,
        videoUrl: 'https://www.youtube.com/watch?v=ns4G0AkHBXY',
        duration: 12,
      },
    ],
  });

  const cncQuiz3Questions: QuizQuestion[] = [
    {
      id: '1',
      type: 'multiple_choice',
      question: 'What is the typical maximum rapid rate on a CNC mill?',
      options: [
        '100 IPM',
        '500 IPM',
        '1,000 IPM',
        '2,000 IPM',
      ],
      correctAnswer: 2,
      explanation: 'CNC mills can have rapid rates up to 1,000 IPM (inches per minute), making table movement a serious crushing hazard.',
    },
    {
      id: '2',
      type: 'true_false',
      question: 'On a CNC lathe, the tool rotates and the workpiece remains stationary.',
      correctAnswer: false,
      explanation: 'On a lathe, the WORKPIECE rotates while the tool is held stationary or moves linearly. This is the opposite of a mill.',
    },
    {
      id: '3',
      type: 'multiple_choice',
      question: 'Why are CNC lathes considered especially dangerous for entanglement?',
      options: [
        'They use more coolant',
        'The rotating workpiece can catch loose clothing',
        'They are louder than mills',
        'They have more tools',
      ],
      correctAnswer: 1,
      explanation: 'The rotating workpiece on a lathe presents extreme entanglement risk - any loose clothing, hair, or jewelry can be caught and pull you in.',
    },
    {
      id: '4',
      type: 'multiple_choice',
      question: 'What should you use to remove chips from a CNC machine?',
      options: [
        'Your hands',
        'Gloves',
        'Brush or compressed air',
        'A rag',
      ],
      correctAnswer: 2,
      explanation: 'Always use a brush or compressed air to remove chips. Chips are hot and sharp - never remove them with your hands.',
    },
    {
      id: '5',
      type: 'true_false',
      question: 'You should always run a new CNC program at reduced speed first.',
      correctAnswer: true,
      explanation: 'Always verify new programs at reduced speed to catch potential collisions or errors before they cause damage or injury.',
    },
  ];

  await prisma.quiz.create({
    data: {
      moduleId: cncModule3.id,
      title: 'Machine-Specific Hazards Quiz',
      description: 'Test your knowledge of hazards specific to CNC mills and lathes.',
      questions: JSON.stringify(cncQuiz3Questions),
      passingScore: 80,
      timeLimit: 10,
    },
  });

  // Module 4: Emergency Procedures
  const cncModule4 = await prisma.courseModule.create({
    data: {
      courseId: cncSafetyCourse.id,
      order: 4,
      title: 'Emergency Procedures',
      description: 'Critical actions for emergency situations',
    },
  });

  await prisma.moduleLesson.createMany({
    data: [
      {
        moduleId: cncModule4.id,
        order: 1,
        title: 'Emergency Stop Systems',
        content: `# Emergency Stop Systems

Every CNC machine has an Emergency Stop (E-Stop) system. Knowing how to use it properly can prevent serious injury.

## The E-Stop Button

### Location
- Large red mushroom-head button
- Located on control panel
- May have multiple locations on large machines
- Some machines have foot pedal E-Stops

### Function
When pressed:
1. Immediately cuts power to servo motors
2. Stops spindle rotation
3. Stops all axis movement
4. Activates brakes (if equipped)
5. Does NOT cut power to hydraulics or pneumatics on all machines

### When to Use E-Stop
✅ Any unexpected machine behavior
✅ Someone in danger zone
✅ Tool breakage
✅ Workpiece coming loose
✅ Fire or smoke
✅ Any doubt about safety

### When NOT to Use E-Stop
❌ Normal program stop (use Feed Hold)
❌ Routine tool changes
❌ Minor issues that can wait

## After E-Stop Activation

1. **Assess the situation** - Don't immediately reset
2. **Identify the cause** - What triggered the stop?
3. **Clear the hazard** - Remove the dangerous condition
4. **Report the incident** - Document what happened
5. **Reset properly** - Follow machine-specific reset procedure

## Feed Hold vs E-Stop

| Feed Hold | E-Stop |
|-----------|--------|
| Controlled stop | Immediate stop |
| Program can resume | Program must restart |
| Spindle continues | Spindle stops |
| Use for minor issues | Use for emergencies |`,
        duration: 10,
      },
      {
        moduleId: cncModule4.id,
        order: 2,
        title: 'Injury Response Protocol',
        content: `# Injury Response Protocol

Despite all precautions, injuries can occur. Knowing how to respond quickly and correctly can save lives.

## Immediate Response: The ABCs

### A - Assess
- Is the scene safe to approach?
- What type of injury occurred?
- Is the machine still running?

### B - Barrier
- Stop the machine if safe to do so
- Prevent others from entering hazard area
- Don't move the injured person unless necessary

### C - Call
- Alert first aid responders
- Call 911 for serious injuries
- Provide clear location and injury description

## Specific Injury Types

### Cuts and Lacerations
1. Apply direct pressure with clean cloth
2. Elevate the wound above heart if possible
3. Do NOT remove embedded objects
4. Seek medical attention for deep cuts

### Amputations
1. Call 911 immediately
2. Control bleeding with direct pressure
3. Elevate the limb
4. Preserve the amputated part:
   - Wrap in clean, damp cloth
   - Place in plastic bag
   - Keep cool (NOT directly on ice)
5. Time is critical - transport quickly

### Eye Injuries
1. Do NOT rub the eye
2. For chemicals: Flush with eyewash for 15+ minutes
3. For embedded objects: Do NOT remove
4. Cover both eyes (reduces movement)
5. Seek immediate medical attention

### Burns
1. Cool with running water (not ice)
2. Do not apply butter, oil, or ointments
3. Cover loosely with clean cloth
4. Seek medical attention for severe burns

## Documentation Requirements
- Incident report within 24 hours
- OSHA 300 log if applicable
- Root cause investigation
- Corrective action implementation`,
        duration: 12,
      },
    ],
  });

  const cncQuiz4Questions: QuizQuestion[] = [
    {
      id: '1',
      type: 'multiple_choice',
      question: 'What does pressing the E-Stop button do?',
      options: [
        'Only stops the spindle',
        'Pauses the program for resumption',
        'Immediately cuts power to servo motors and stops all movement',
        'Turns off the machine completely',
      ],
      correctAnswer: 2,
      explanation: 'E-Stop immediately cuts power to servo motors, stops the spindle, and stops all axis movement.',
    },
    {
      id: '2',
      type: 'true_false',
      question: 'Feed Hold should be used instead of E-Stop for routine program stops.',
      correctAnswer: true,
      explanation: 'Feed Hold provides a controlled stop and allows program resumption. E-Stop should be reserved for true emergencies.',
    },
    {
      id: '3',
      type: 'multiple_choice',
      question: 'For an eye injury from chemicals, how long should you flush with eyewash?',
      options: [
        '30 seconds',
        '2-3 minutes',
        '5 minutes',
        '15+ minutes',
      ],
      correctAnswer: 3,
      explanation: 'Chemical eye injuries require flushing for at least 15 minutes to adequately dilute and remove the chemical.',
    },
    {
      id: '4',
      type: 'multiple_choice',
      question: 'How should an amputated body part be preserved?',
      options: [
        'Directly on ice',
        'In warm water',
        'Wrapped in damp cloth, in plastic bag, kept cool',
        'Left at room temperature',
      ],
      correctAnswer: 2,
      explanation: 'Amputated parts should be wrapped in clean damp cloth, placed in a plastic bag, and kept cool but NOT directly on ice.',
    },
    {
      id: '5',
      type: 'true_false',
      question: 'You should immediately remove any objects embedded in a wound.',
      correctAnswer: false,
      explanation: 'Never remove embedded objects - they may be controlling bleeding. Leave removal to medical professionals.',
    },
  ];

  await prisma.quiz.create({
    data: {
      moduleId: cncModule4.id,
      title: 'Emergency Procedures Quiz',
      description: 'Test your knowledge of emergency response procedures.',
      questions: JSON.stringify(cncQuiz4Questions),
      passingScore: 80,
      timeLimit: 10,
    },
  });

  // Module 5: Lockout/Tagout Procedures
  const cncModule5 = await prisma.courseModule.create({
    data: {
      courseId: cncSafetyCourse.id,
      order: 5,
      title: 'Lockout/Tagout Procedures',
      description: 'OSHA-compliant energy isolation procedures',
    },
  });

  await prisma.moduleLesson.createMany({
    data: [
      {
        moduleId: cncModule5.id,
        order: 1,
        title: 'LOTO Fundamentals',
        content: `# Lockout/Tagout (LOTO) Fundamentals

Lockout/Tagout procedures are required by OSHA whenever maintenance or servicing could expose workers to hazardous energy.

## What is LOTO?

**Lockout**: Physically preventing equipment from being energized by placing a lock on energy isolation devices.

**Tagout**: Warning labels placed on isolation devices indicating that equipment must not be operated.

## When is LOTO Required?

LOTO is required when:
- Servicing or maintaining equipment
- Clearing jams where guards must be removed
- Performing repairs inside machine enclosure
- Working on electrical systems

LOTO is NOT required for:
- Normal production operations
- Minor adjustments during normal operation
- Changes that don't expose worker to hazardous energy

## Types of Hazardous Energy

| Energy Type | Examples | Isolation Method |
|-------------|----------|-----------------|
| Electrical | Motors, controls | Disconnect switch |
| Mechanical | Springs, gravity | Block, restraint |
| Hydraulic | Cylinders, accumulators | Valve, bleed |
| Pneumatic | Air cylinders, lines | Valve, vent |
| Thermal | Hot surfaces, steam | Cool down period |
| Chemical | Cutting fluids | Drain, purge |

## The Six Steps of LOTO

1. **Preparation** - Identify all energy sources
2. **Notification** - Inform affected employees
3. **Shutdown** - Turn off equipment normally
4. **Isolation** - Disconnect energy sources
5. **Lockout/Tagout** - Apply locks and tags
6. **Verification** - Test that equipment won't start`,
        duration: 15,
      },
      {
        moduleId: cncModule5.id,
        order: 2,
        title: 'Applying LOTO to CNC Machines',
        content: `# Applying LOTO to CNC Machines

CNC machines have multiple energy sources that must be isolated. A proper LOTO procedure addresses all of them.

## Energy Sources on Typical CNC Machines

### Primary Electrical
- Main disconnect switch
- Often a large red handle
- Located near machine or on wall
- Locks in OFF position

### Control Power
- May be separate from main power
- Often a key switch or breaker
- Controls logic but not main motors

### Hydraulic Systems
- Chuck clamping
- Tailstock
- Pallet changers
- Isolate pump AND bleed pressure

### Pneumatic Systems
- Tool unclamping
- Door interlocks
- Chip blowers
- Close valve AND bleed lines

### Mechanical Energy
- Counterweights on vertical machines
- Springs in tool changers
- Gravity (parts in fixtures)
- Block or restrain as needed

## CNC-Specific LOTO Procedure

1. **Stop the current cycle** (Feed Hold, then Cycle Stop)
2. **Position axes safely** (clear of work zone)
3. **Stop the spindle**
4. **Turn off main power** at control
5. **Activate main disconnect**
6. **Apply your personal lock**
7. **Apply tag with your name and date**
8. **Bleed hydraulic pressure** (check gauge)
9. **Bleed pneumatic pressure** (check gauge)
10. **Verify** - Try to start machine

## Your Personal Lock

- Only YOU can remove your lock
- Keyed differently from all others
- Has your identification on it
- Never share or borrow locks`,
        duration: 12,
      },
    ],
  });

  const cncQuiz5Questions: QuizQuestion[] = [
    {
      id: '1',
      type: 'multiple_choice',
      question: 'What does LOTO stand for?',
      options: [
        'Lock Out Trouble Only',
        'Lockout/Tagout',
        'Loose Objects To Observe',
        'Low Output Test Operation',
      ],
      correctAnswer: 1,
      explanation: 'LOTO stands for Lockout/Tagout - procedures for isolating hazardous energy during maintenance.',
    },
    {
      id: '2',
      type: 'multiple_choice',
      question: 'How many steps are in a proper LOTO procedure?',
      options: [
        '4',
        '5',
        '6',
        '8',
      ],
      correctAnswer: 2,
      explanation: 'The six steps are: Preparation, Notification, Shutdown, Isolation, Lockout/Tagout, and Verification.',
    },
    {
      id: '3',
      type: 'true_false',
      question: 'After turning off the main disconnect, LOTO is complete.',
      correctAnswer: false,
      explanation: 'You must also bleed hydraulic and pneumatic pressure, apply locks and tags, and VERIFY the machine cannot start.',
    },
    {
      id: '4',
      type: 'multiple_choice',
      question: 'Who can remove your personal LOTO lock?',
      options: [
        'Any supervisor',
        'The safety officer',
        'Only you',
        'Anyone with a master key',
      ],
      correctAnswer: 2,
      explanation: 'Only you can remove your personal lock. This ensures you control when the machine is reenergized.',
    },
    {
      id: '5',
      type: 'true_false',
      question: 'LOTO is required for all maintenance tasks, including minor adjustments.',
      correctAnswer: false,
      explanation: 'LOTO is not required for minor adjustments during normal operation that don\'t expose workers to hazardous energy.',
    },
  ];

  await prisma.quiz.create({
    data: {
      moduleId: cncModule5.id,
      title: 'Lockout/Tagout Final Assessment',
      description: 'Final quiz on LOTO procedures for CNC machines.',
      questions: JSON.stringify(cncQuiz5Questions),
      passingScore: 80,
      timeLimit: 10,
    },
  });

  // ============================================================================
  // COURSE 2: Hydraulic Systems Maintenance
  // ============================================================================
  const hydraulicsCourse = await prisma.course.create({
    data: {
      title: 'Hydraulic Systems Maintenance',
      description: 'Comprehensive training on industrial hydraulic systems covering principles, components, troubleshooting, and preventive maintenance. Learn to diagnose common failures and maintain system efficiency.',
      thumbnail: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?w=800&q=80',
      duration: 240, // 4 hours
      difficulty: 'intermediate',
      instructor: 'David Rodriguez, Hydraulics Specialist',
      published: true,
    },
  });

  // Module 1: Hydraulic Fundamentals
  const hydModule1 = await prisma.courseModule.create({
    data: {
      courseId: hydraulicsCourse.id,
      order: 1,
      title: 'Hydraulic Fundamentals',
      description: 'Core principles of hydraulic power transmission',
    },
  });

  await prisma.moduleLesson.createMany({
    data: [
      {
        moduleId: hydModule1.id,
        order: 1,
        title: "Pascal's Law and Hydraulic Principles",
        content: `# Pascal's Law and Hydraulic Principles

Understanding the fundamental physics behind hydraulics is essential for effective troubleshooting and maintenance.

## Pascal's Law

> "Pressure applied to a confined fluid is transmitted undiminished in all directions throughout the fluid."

This principle is the foundation of all hydraulic systems.

### What This Means in Practice

- Pressure is equal at all points in a closed system
- Small input forces can create large output forces
- Direction of force application doesn't matter

## Key Hydraulic Formulas

### Pressure
\`\`\`
Pressure (PSI) = Force (lbs) ÷ Area (sq inches)
P = F / A
\`\`\`

### Flow Rate
\`\`\`
Flow (GPM) = Cylinder Area (sq in) × Speed (in/min) ÷ 231
Q = (A × V) / 231
\`\`\`

### Hydraulic Power
\`\`\`
Horsepower = Pressure (PSI) × Flow (GPM) ÷ 1714
HP = (P × Q) / 1714
\`\`\`

## Force Multiplication Example

A hydraulic press with:
- Input piston: 1 sq inch
- Output piston: 10 sq inches
- Input force: 100 lbs

Result:
- System pressure: 100 PSI (100 lbs ÷ 1 sq in)
- Output force: 1,000 lbs (100 PSI × 10 sq in)

**Force multiplication = 10:1**

## Why Hydraulics?

| Advantage | Description |
|-----------|-------------|
| High power density | Small components, big forces |
| Precise control | Speed and position easily controlled |
| Self-lubricating | Fluid lubricates components |
| Overload protection | Relief valves prevent damage |`,
        duration: 15,
      },
      {
        moduleId: hydModule1.id,
        order: 2,
        title: 'Hydraulic System Components',
        content: `# Hydraulic System Components

Every hydraulic system consists of the same basic components working together.

## The Hydraulic Circuit

A basic hydraulic system includes:
1. **Reservoir** - Stores fluid
2. **Pump** - Creates flow
3. **Valves** - Control direction, pressure, flow
4. **Actuator** - Converts hydraulic energy to mechanical work
5. **Lines** - Connects components

## Reservoirs

Functions:
- Store hydraulic fluid
- Allow air to escape from fluid
- Help cool the fluid
- Allow contaminants to settle

Key features:
- Baffles to separate inlet and outlet
- Sight glass for level checking
- Fill/breather cap
- Drain plug

## Pumps

### Gear Pumps
- Simple, reliable
- Fixed displacement
- Lower efficiency
- Used for low-pressure applications

### Vane Pumps
- Higher efficiency
- Can be variable displacement
- Quieter operation
- Medium pressure range

### Piston Pumps
- Highest efficiency
- Highest pressure capability
- Variable displacement available
- Most expensive

## Valves

### Directional Control Valves
- Control direction of fluid flow
- 2-way, 3-way, 4-way configurations
- Manual, solenoid, or pilot operated

### Pressure Control Valves
- Relief valves (safety)
- Reducing valves (limit downstream pressure)
- Sequence valves (operation order)

### Flow Control Valves
- Control actuator speed
- Compensated or non-compensated
- Meter-in vs meter-out

## Actuators

### Cylinders
- Linear motion
- Single or double acting
- Various mounting styles

### Motors
- Rotary motion
- Gear, vane, or piston type
- Fixed or variable displacement`,
        duration: 18,
      },
    ],
  });

  const hydQuiz1Questions: QuizQuestion[] = [
    {
      id: '1',
      type: 'multiple_choice',
      question: "According to Pascal's Law, pressure in a confined fluid is:",
      options: [
        'Reduced as it flows through the system',
        'Transmitted undiminished in all directions',
        'Concentrated at the pump outlet',
        'Highest at the bottom of the reservoir',
      ],
      correctAnswer: 1,
      explanation: "Pascal's Law states that pressure is transmitted undiminished in all directions throughout a confined fluid.",
    },
    {
      id: '2',
      type: 'multiple_choice',
      question: 'Which pump type offers the highest efficiency and pressure capability?',
      options: [
        'Gear pump',
        'Vane pump',
        'Piston pump',
        'Centrifugal pump',
      ],
      correctAnswer: 2,
      explanation: 'Piston pumps offer the highest efficiency and pressure capability, though they are the most expensive.',
    },
    {
      id: '3',
      type: 'true_false',
      question: 'A relief valve is used to control the direction of fluid flow.',
      correctAnswer: false,
      explanation: 'Relief valves are pressure control valves that provide safety by limiting maximum system pressure. Directional control valves control flow direction.',
    },
    {
      id: '4',
      type: 'multiple_choice',
      question: 'In the hydraulic power formula HP = (P × Q) / 1714, what does Q represent?',
      options: [
        'Pressure in PSI',
        'Flow rate in GPM',
        'Force in pounds',
        'Quality factor',
      ],
      correctAnswer: 1,
      explanation: 'Q represents flow rate in gallons per minute (GPM). P is pressure in PSI.',
    },
    {
      id: '5',
      type: 'multiple_choice',
      question: 'What is the purpose of baffles in a hydraulic reservoir?',
      options: [
        'To increase pressure',
        'To heat the fluid',
        'To separate inlet and outlet and allow air to escape',
        'To filter particles',
      ],
      correctAnswer: 2,
      explanation: 'Baffles separate the inlet and outlet areas, allowing air to escape and contaminants to settle before fluid is recirculated.',
    },
  ];

  await prisma.quiz.create({
    data: {
      moduleId: hydModule1.id,
      title: 'Hydraulic Fundamentals Quiz',
      description: 'Test your understanding of basic hydraulic principles.',
      questions: JSON.stringify(hydQuiz1Questions),
      passingScore: 80,
      timeLimit: 15,
    },
  });

  // Module 2: Troubleshooting Hydraulic Problems
  const hydModule2 = await prisma.courseModule.create({
    data: {
      courseId: hydraulicsCourse.id,
      order: 2,
      title: 'Troubleshooting Hydraulic Problems',
      description: 'Systematic approaches to diagnosing hydraulic system failures',
    },
  });

  await prisma.moduleLesson.createMany({
    data: [
      {
        moduleId: hydModule2.id,
        order: 1,
        title: 'Common Hydraulic Symptoms',
        content: `# Common Hydraulic Symptoms

Learning to recognize symptoms is the first step in effective troubleshooting.

## Symptom Categories

### No Movement
The actuator doesn't move at all.

Possible causes:
- No fluid (low reservoir)
- Pump not running
- Relief valve stuck open
- Directional valve not shifting
- Cylinder seals failed

### Slow Movement
Actuator moves but slower than normal.

Possible causes:
- Low pump output
- Internal leakage
- Restricted lines
- Low relief valve setting
- Worn cylinder

### Erratic Movement
Actuator moves inconsistently.

Possible causes:
- Air in system (foaming)
- Contaminated fluid
- Sticking valve
- Worn pump
- Loose connections

### Excessive Noise
System sounds abnormal.

| Sound | Likely Cause |
|-------|--------------|
| Whining | Cavitation (pump starving) |
| Knocking | Air in system |
| Squealing | Restricted inlet |
| Chattering | Valve instability |

### Overheating
Fluid temperature above normal.

Possible causes:
- Low reservoir level
- Plugged cooler
- Relief valve bypassing
- Internal leakage
- Oversized pump for application

### Foaming
Air bubbles visible in reservoir.

Causes:
- Air leak on pump inlet
- Low fluid level
- Wrong fluid type
- Return line above fluid level`,
        videoUrl: 'https://www.youtube.com/watch?v=UioZLWt-1vs',
        duration: 15,
      },
      {
        moduleId: hydModule2.id,
        order: 2,
        title: 'Diagnostic Procedures',
        content: `# Diagnostic Procedures

Systematic troubleshooting saves time and prevents unnecessary parts replacement.

## The Troubleshooting Process

### Step 1: Gather Information
- What exactly is the problem?
- When did it start?
- What changed recently?
- Any unusual sounds, smells, or temperatures?
- Check operator logbooks

### Step 2: Check the Basics
Before complex diagnosis:
- Reservoir fluid level
- Fluid condition (color, smell)
- Filter indicator
- Pressure gauges
- Temperature

### Step 3: Isolate the Problem Area

Use the "half-split" method:
1. Test at the middle of the circuit
2. If OK, problem is downstream
3. If bad, problem is upstream
4. Continue splitting until found

### Step 4: Test Systematically

**Pressure Testing**
- Test at pump outlet
- Compare to specification
- Note if pressure drops during operation

**Flow Testing**
- Use a flow meter
- Test pump output
- Check for internal leakage

**Temperature Testing**
- Infrared thermometer
- Compare component temperatures
- Hot spots indicate friction/leakage

## Essential Test Equipment

1. **Pressure gauges** - Multiple ranges
2. **Flow meter** - Sized for your system
3. **Thermometer** - IR type preferred
4. **Multimeter** - For solenoid testing
5. **Test point fittings** - Pre-installed in system

## Diagnostic Decision Tree

\`\`\`
No movement?
├─ Check pump running
│  ├─ No → Check motor/power
│  └─ Yes → Check pressure
│     ├─ No pressure → Pump failed or relief stuck
│     └─ Has pressure → Valve or cylinder issue
\`\`\``,
        duration: 18,
      },
      {
        moduleId: hydModule2.id,
        order: 3,
        title: 'Contamination Control',
        content: `# Contamination Control

80% of hydraulic system failures are caused by contamination. Prevention is critical.

## Types of Contamination

### Particle Contamination
- Metal wear particles
- Seal fragments
- External dirt ingression
- Assembly debris

### Fluid Degradation
- Oxidation (from heat)
- Water contamination
- Mixed fluids
- Bacterial growth

### Air Contamination
- Dissolved air (normal)
- Free air (problematic)
- Causes cavitation and erratic operation

## Sources of Contamination

| Source | Prevention |
|--------|------------|
| New fluid | Always filter before adding |
| New components | Flush before installation |
| Breather cap | Use desiccant breathers |
| Cylinder rod seals | Keep wipers clean |
| Hose assemblies | Cap ends during assembly |

## Cleanliness Standards

ISO 4406 Cleanliness Code:
- Format: XX/YY/ZZ
- XX = particles >4μm per ml
- YY = particles >6μm per ml
- ZZ = particles >14μm per ml

Typical requirements:
- Servo systems: 15/13/10
- Industrial: 17/15/12
- Mobile: 19/17/14

## Maintaining Cleanliness

1. **Filtration**
   - High-pressure filters
   - Return line filters
   - Kidney loop filtration
   - Change per indicator

2. **Proper Fluid Handling**
   - Store containers properly
   - Use clean transfer equipment
   - Filter all fluid entering system
   - Keep reservoir sealed

3. **Seal Management**
   - Replace seals during repairs
   - Use correct seal materials
   - Install seals properly
   - Inspect rod wiper condition`,
        duration: 15,
      },
    ],
  });

  const hydQuiz2Questions: QuizQuestion[] = [
    {
      id: '1',
      type: 'multiple_choice',
      question: 'What percentage of hydraulic system failures are caused by contamination?',
      options: [
        '40%',
        '60%',
        '80%',
        '95%',
      ],
      correctAnswer: 2,
      explanation: 'Approximately 80% of hydraulic system failures are caused by contamination, making contamination control critical.',
    },
    {
      id: '2',
      type: 'multiple_choice',
      question: 'A whining sound from a hydraulic pump typically indicates:',
      options: [
        'Air in the system',
        'Cavitation (pump starving for fluid)',
        'Excessive pressure',
        'Normal operation',
      ],
      correctAnswer: 1,
      explanation: 'A whining sound typically indicates cavitation - the pump is not receiving adequate fluid, causing vacuum bubbles to collapse.',
    },
    {
      id: '3',
      type: 'true_false',
      question: 'New hydraulic fluid can be added directly to the system without filtering.',
      correctAnswer: false,
      explanation: 'New fluid should always be filtered before adding to the system. New fluid from containers often contains contamination above acceptable levels.',
    },
    {
      id: '4',
      type: 'multiple_choice',
      question: 'The "half-split" troubleshooting method involves:',
      options: [
        'Splitting the fluid between two reservoirs',
        'Testing at the middle of the circuit to isolate problem area',
        'Dividing the pressure in half',
        'Using two technicians',
      ],
      correctAnswer: 1,
      explanation: 'Half-split testing means testing at the middle of the circuit - if the test is good, the problem is downstream; if bad, it\'s upstream.',
    },
    {
      id: '5',
      type: 'multiple_choice',
      question: 'Hot spots detected with an infrared thermometer typically indicate:',
      options: [
        'Normal operation',
        'Friction or internal leakage',
        'The system needs more fluid',
        'The pump is too large',
      ],
      correctAnswer: 1,
      explanation: 'Hot spots indicate energy being converted to heat through friction or internal leakage, pointing to failing components.',
    },
  ];

  await prisma.quiz.create({
    data: {
      moduleId: hydModule2.id,
      title: 'Troubleshooting Quiz',
      description: 'Test your diagnostic knowledge.',
      questions: JSON.stringify(hydQuiz2Questions),
      passingScore: 80,
      timeLimit: 15,
    },
  });

  // Module 3: Preventive Maintenance
  const hydModule3 = await prisma.courseModule.create({
    data: {
      courseId: hydraulicsCourse.id,
      order: 3,
      title: 'Preventive Maintenance',
      description: 'Scheduled maintenance procedures for hydraulic systems',
    },
  });

  await prisma.moduleLesson.createMany({
    data: [
      {
        moduleId: hydModule3.id,
        order: 1,
        title: 'Fluid Analysis and Maintenance',
        content: `# Fluid Analysis and Maintenance

Hydraulic fluid is the lifeblood of the system. Proper maintenance extends component life dramatically.

## Regular Fluid Checks

### Daily Checks
- Reservoir level (via sight glass)
- Fluid color (should be clear, not dark)
- Temperature (normal operating range)
- Unusual odors

### Weekly Checks
- Filter condition indicators
- Look for leaks at connections
- Check reservoir for foam/air
- Verify gauge operation

### Monthly Checks
- Sample fluid for analysis
- Inspect reservoir interior (if accessible)
- Check breather condition
- Verify heater/cooler operation

## Fluid Analysis

Professional oil analysis reveals:

| Test | What It Shows |
|------|--------------|
| Viscosity | Fluid breakdown or dilution |
| Particle count | Wear or contamination level |
| Water content | Moisture contamination |
| Acid number | Oxidation level |
| Metals analysis | Specific component wear |

## When to Change Fluid

Change when analysis shows:
- Viscosity change >10%
- Particle counts exceed target
- Water content >0.1%
- Acid number doubled from new
- Unusual metals present

**Or** per manufacturer schedule (typically 2,000-4,000 hours)

## Fluid Change Procedure

1. Warm system to operating temperature
2. Drain reservoir completely
3. Clean reservoir interior
4. Change filters
5. Fill with filtered new fluid
6. Run system briefly
7. Check level and top off
8. Run through all functions
9. Re-check level after air purge

## Proper Fluid Storage

- Store indoors, off ground
- Keep containers sealed
- Use FIFO (first in, first out)
- Check shelf life (typically 5 years)
- Filter before use`,
        duration: 15,
      },
      {
        moduleId: hydModule3.id,
        order: 2,
        title: 'Filter Maintenance',
        content: `# Filter Maintenance

Filters are your primary defense against contamination. Proper maintenance is essential.

## Types of Hydraulic Filters

### Pressure Line Filters
- Located after pump
- Protect downstream components
- High-collapse strength required
- Usually have bypass valve

### Return Line Filters
- Filter fluid before reservoir
- Catch wear particles
- Lower pressure rating
- Larger micron rating acceptable

### Suction Strainers
- Protect pump inlet
- Coarse filtration (100+ mesh)
- Must allow adequate flow
- Check regularly for blockage

### Kidney Loop Filters
- Separate filtration circuit
- Continuous polishing
- Can achieve very fine filtration
- Doesn't affect main circuit

## Filter Ratings

**Beta Ratio (βx)**
- Measures filter efficiency
- βx = (upstream particles ≥x) ÷ (downstream particles ≥x)
- β10 ≥ 200 means 99.5% efficient at 10 microns

**Micron Rating**
- Absolute: No particles larger than rated
- Nominal: Average size removed

## When to Change Filters

### By Indicator
- Visual pop-up indicator
- Electrical sensor
- Differential pressure gauge

### By Schedule
- Follow manufacturer recommendations
- Consider operating conditions
- Track actual service life

### By Analysis
- Particle counts trending up
- After system contamination
- Following component failure

## Filter Change Procedure

1. Shut down system
2. Relieve pressure
3. Have containment ready
4. Remove old element
5. Inspect bowl/housing
6. Install new element
7. Verify seals are correct
8. Start system and check for leaks
9. Verify indicator reset`,
        duration: 12,
      },
    ],
  });

  const hydQuiz3Questions: QuizQuestion[] = [
    {
      id: '1',
      type: 'multiple_choice',
      question: 'A viscosity change greater than what percentage indicates fluid should be changed?',
      options: [
        '5%',
        '10%',
        '25%',
        '50%',
      ],
      correctAnswer: 1,
      explanation: 'Viscosity change greater than 10% from the original specification indicates the fluid has degraded and should be changed.',
    },
    {
      id: '2',
      type: 'multiple_choice',
      question: 'What does a Beta ratio of β10 ≥ 200 mean?',
      options: [
        'The filter removes 200 micron particles',
        'The filter is 99.5% efficient at 10 microns',
        'The filter capacity is 200 gallons',
        'Change filter every 200 hours',
      ],
      correctAnswer: 1,
      explanation: 'β10 ≥ 200 means for every 200 particles 10 microns or larger entering the filter, only 1 passes through (99.5% efficiency).',
    },
    {
      id: '3',
      type: 'true_false',
      question: 'Suction strainers provide fine filtration to protect the pump.',
      correctAnswer: false,
      explanation: 'Suction strainers provide coarse filtration (100+ mesh) primarily to keep large debris out. Fine filtration on the suction side can cause pump cavitation.',
    },
    {
      id: '4',
      type: 'multiple_choice',
      question: 'What is the maximum acceptable water content in hydraulic fluid?',
      options: [
        '0.01%',
        '0.1%',
        '1%',
        '5%',
      ],
      correctAnswer: 1,
      explanation: 'Water content above 0.1% (1000 ppm) indicates significant moisture contamination requiring attention.',
    },
    {
      id: '5',
      type: 'multiple_choice',
      question: 'What is the purpose of a kidney loop filtration system?',
      options: [
        'Filter the pump inlet',
        'Provide emergency backup filtration',
        'Continuously polish fluid without affecting main circuit',
        'Cool the hydraulic fluid',
      ],
      correctAnswer: 2,
      explanation: 'Kidney loop systems provide continuous polishing filtration in a separate circuit, achieving very fine cleanliness without affecting main circuit operation.',
    },
  ];

  await prisma.quiz.create({
    data: {
      moduleId: hydModule3.id,
      title: 'Preventive Maintenance Quiz',
      description: 'Test your knowledge of hydraulic maintenance procedures.',
      questions: JSON.stringify(hydQuiz3Questions),
      passingScore: 80,
      timeLimit: 15,
    },
  });

  // ============================================================================
  // COURSE 3: Quality Control & Inspection
  // ============================================================================
  const qcCourse = await prisma.course.create({
    data: {
      title: 'Quality Control & Inspection Techniques',
      description: 'Master measurement techniques and quality control procedures for manufacturing. Learn to use precision instruments, interpret specifications, and implement statistical process control.',
      thumbnail: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&q=80',
      duration: 200, // 3.3 hours
      difficulty: 'intermediate',
      instructor: 'Sarah Mitchell, Quality Engineer',
      published: true,
    },
  });

  // Module 1: Measurement Fundamentals
  const qcModule1 = await prisma.courseModule.create({
    data: {
      courseId: qcCourse.id,
      order: 1,
      title: 'Measurement Fundamentals',
      description: 'Core concepts of precision measurement',
    },
  });

  await prisma.moduleLesson.createMany({
    data: [
      {
        moduleId: qcModule1.id,
        order: 1,
        title: 'Understanding Tolerances',
        content: `# Understanding Tolerances

Tolerances define the acceptable variation in a dimension. Understanding them is fundamental to quality inspection.

## What is a Tolerance?

A tolerance is the total amount a dimension may vary. It defines the limits within which a feature must lie.

### Example
Dimension: 1.000 ± 0.005

- Nominal size: 1.000"
- Upper limit: 1.005"
- Lower limit: 0.995"
- **Tolerance: 0.010"**

## Types of Tolerances

### Bilateral Tolerance
Variation in both directions from nominal:
- 1.000 ± 0.005
- Allows +0.005 and -0.005

### Unilateral Tolerance
Variation in only one direction:
- 1.000 +0.010/-0.000
- Allows up to +0.010, no negative

### Limit Dimensions
Shows actual limits directly:
- 1.005/0.995
- No math required

## Fits and Clearances

### Clearance Fit
- Hole is always larger than shaft
- Parts slide freely
- Example: Sliding bushings

### Interference Fit
- Shaft is always larger than hole
- Requires press/heat to assemble
- Example: Press-fit bearings

### Transition Fit
- May be clearance or interference
- Depending on actual sizes
- Example: Locational fits

## Reading Engineering Drawings

Standard tolerance blocks indicate:
- Default fractional tolerance: ±1/64"
- Default decimal (.XX): ±0.01"
- Default decimal (.XXX): ±0.005"
- Angular: ±0.5°

Always check the title block for specific drawing standards.

## Geometric Tolerancing (GD&T)

GD&T controls:
- Form (flatness, straightness, circularity)
- Profile (line, surface)
- Orientation (perpendicularity, angularity)
- Location (position, concentricity)
- Runout (circular, total)`,
        duration: 15,
      },
      {
        moduleId: qcModule1.id,
        order: 2,
        title: 'Precision Measuring Instruments',
        content: `# Precision Measuring Instruments

Selecting the right instrument for the measurement is critical for accurate results.

## The 10:1 Rule

Your measuring instrument should be at least 10 times more accurate than the tolerance you're measuring.

Example:
- Tolerance: ±0.005" (0.010" total)
- Instrument accuracy needed: 0.001" or better

## Common Instruments

### Rules and Scales
- Resolution: 1/64" to 1/32"
- Use for: Layout, rough measurements
- Accuracy: ±1/64"

### Calipers
**Vernier Calipers**
- Resolution: 0.001"
- Use for: OD, ID, depth, step
- Accuracy: ±0.001"

**Dial Calipers**
- Resolution: 0.001"
- Easier to read than vernier
- Check for indicator damage

**Digital Calipers**
- Resolution: 0.0005"
- Easy to read
- Battery dependent

### Micrometers
**Outside Micrometers**
- Resolution: 0.0001" (with vernier)
- Use for: Precision OD
- Accuracy: ±0.0001"

**Inside Micrometers**
- Resolution: 0.001"
- Use for: Bore measurement
- Requires feel and practice

**Depth Micrometers**
- Resolution: 0.001"
- Use for: Precise depths
- Base must be flat on reference

### Height Gauges
- Resolution: 0.0005"
- Use for: Layout, height measurement
- Requires surface plate

### Dial/Digital Indicators
- Resolution: 0.0001" to 0.001"
- Use for: Runout, alignment, comparison
- Must be mounted properly

## Care and Handling

1. **Clean before and after use**
2. **Store properly** (cases, no stacking)
3. **Check calibration** regularly
4. **Never drop** instruments
5. **Control temperature** (wait for stabilization)
6. **Protect measuring faces**`,
        duration: 18,
      },
      {
        moduleId: qcModule1.id,
        order: 3,
        title: 'Measurement Technique',
        content: `# Measurement Technique

How you take a measurement is as important as what instrument you use.

## Measurement Errors

### Parallax Error
- Reading scale at an angle
- Solution: View straight on

### Temperature Error
- Materials expand/contract with temperature
- Steel: ~6.5 μin/in/°F
- Always measure at 68°F (20°C) or apply correction

### Force Error
- Too much measuring pressure
- Particularly affects soft materials
- Use consistent, light force

### Abbe Error
- Misalignment between scale and measured feature
- Why micrometers are more accurate than calipers

## Proper Technique

### Using Calipers

1. Clean the jaws and part
2. Close jaws on feature
3. Use light, consistent pressure
4. Lock if available
5. Read at eye level
6. Take multiple readings
7. Record median value

### Using Micrometers

1. Clean anvil, spindle, and part
2. Use ratchet stop (not thimble force)
3. Take reading at minimum diameter
4. "Feel" for the right contact
5. Lock and remove from part
6. Read carefully
7. Zero-check after measurement

## Statistical Considerations

### Take Multiple Readings
- Minimum 3 readings per feature
- Use average for best estimate
- Range indicates measurement variation

### Record Keeping
- Date and time
- Instrument ID
- Measured values
- Environmental conditions
- Inspector initials

## Common Mistakes

❌ Measuring hot parts
❌ Dirty measuring surfaces
❌ Wrong instrument for tolerance
❌ Reading at angle (parallax)
❌ Excessive measuring force
❌ Not zeroing instruments
❌ Single readings only`,
        duration: 15,
      },
    ],
  });

  const qcQuiz1Questions: QuizQuestion[] = [
    {
      id: '1',
      type: 'multiple_choice',
      question: 'According to the 10:1 rule, what instrument accuracy is needed to measure a tolerance of ±0.005"?',
      options: [
        '0.005"',
        '0.001"',
        '0.010"',
        '0.050"',
      ],
      correctAnswer: 1,
      explanation: 'The 10:1 rule requires instrument accuracy of at least 10x better than the tolerance. 0.010" tolerance ÷ 10 = 0.001" required accuracy.',
    },
    {
      id: '2',
      type: 'multiple_choice',
      question: 'A dimension of 1.000 +0.010/-0.000 is an example of:',
      options: [
        'Bilateral tolerance',
        'Unilateral tolerance',
        'Limit dimension',
        'Geometric tolerance',
      ],
      correctAnswer: 1,
      explanation: 'This is a unilateral tolerance because variation is allowed in only one direction (positive only).',
    },
    {
      id: '3',
      type: 'true_false',
      question: 'Digital calipers are more accurate than mechanical micrometers.',
      correctAnswer: false,
      explanation: 'Micrometers (±0.0001") are typically more accurate than calipers (±0.001") due to their design eliminating Abbe error.',
    },
    {
      id: '4',
      type: 'multiple_choice',
      question: 'The standard temperature for precision measurement is:',
      options: [
        '72°F (22°C)',
        '70°F (21°C)',
        '68°F (20°C)',
        '65°F (18°C)',
      ],
      correctAnswer: 2,
      explanation: '68°F (20°C) is the international standard temperature for precision measurement. All calibrated dimensions are referenced to this temperature.',
    },
    {
      id: '5',
      type: 'multiple_choice',
      question: 'When using a micrometer, you should use the:',
      options: [
        'Thimble for maximum force',
        'Ratchet stop for consistent force',
        'Maximum hand pressure',
        'Quick close method',
      ],
      correctAnswer: 1,
      explanation: 'The ratchet stop ensures consistent measuring force between readings, improving repeatability and accuracy.',
    },
  ];

  await prisma.quiz.create({
    data: {
      moduleId: qcModule1.id,
      title: 'Measurement Fundamentals Quiz',
      description: 'Test your understanding of measurement principles.',
      questions: JSON.stringify(qcQuiz1Questions),
      passingScore: 80,
      timeLimit: 15,
    },
  });

  // Module 2: Statistical Process Control
  const qcModule2 = await prisma.courseModule.create({
    data: {
      courseId: qcCourse.id,
      order: 2,
      title: 'Statistical Process Control',
      description: 'Using data to monitor and control processes',
    },
  });

  await prisma.moduleLesson.createMany({
    data: [
      {
        moduleId: qcModule2.id,
        order: 1,
        title: 'Introduction to SPC',
        content: `# Introduction to Statistical Process Control

SPC uses statistical methods to monitor and control a process, ensuring it operates at its full potential.

## Why SPC?

Traditional inspection (100% check) has problems:
- Expensive
- Time-consuming
- Finds defects after they're made
- Doesn't prevent future defects

SPC advantages:
- Catches problems early
- Reduces inspection costs
- Improves process understanding
- Enables continuous improvement

## Key Concepts

### Variation
All processes have variation. The goal is to:
1. Minimize variation
2. Keep variation predictable
3. Stay within specification limits

### Types of Variation

**Common Cause (Random)**
- Inherent to the process
- Always present
- Many small sources
- Process is "in control"

**Special Cause (Assignable)**
- Not inherent to process
- Identifiable source
- Can be eliminated
- Process is "out of control"

## The Normal Distribution

Most processes follow a bell curve:
- 68.3% within ±1 standard deviation
- 95.4% within ±2 standard deviations
- 99.7% within ±3 standard deviations

## Process Capability

**Cp (Capability Index)**
\`\`\`
Cp = (USL - LSL) / (6σ)
\`\`\`

- Cp < 1.0: Process cannot meet spec
- Cp = 1.0: Process barely meets spec
- Cp = 1.33: Process is capable
- Cp ≥ 1.67: Process is highly capable

**Cpk (Capability with centering)**
\`\`\`
Cpk = min[(USL - X̄)/(3σ), (X̄ - LSL)/(3σ)]
\`\`\`

Cpk accounts for how centered the process is within limits.`,
        duration: 18,
      },
      {
        moduleId: qcModule2.id,
        order: 2,
        title: 'Control Charts',
        content: `# Control Charts

Control charts are the primary tool for SPC, providing a visual representation of process performance over time.

## X-bar and R Charts (Variables Data)

Used for measured data (dimensions, weights, etc.)

### X-bar Chart
- Plots sample averages
- Shows process centering
- Detects shifts in mean

### R Chart (Range)
- Plots sample ranges
- Shows process variation
- Detects changes in spread

### Setting Up

1. Collect 20-25 subgroups
2. Calculate subgroup averages (X̄)
3. Calculate subgroup ranges (R)
4. Calculate overall average (X̄̄) and average range (R̄)
5. Calculate control limits using factors

**Control Limit Formulas**
\`\`\`
UCL_X = X̄̄ + A2 × R̄
LCL_X = X̄̄ - A2 × R̄
UCL_R = D4 × R̄
LCL_R = D3 × R̄
\`\`\`

### Control Chart Factors (n=5)
- A2 = 0.577
- D3 = 0
- D4 = 2.114

## Interpreting Control Charts

### Process In Control
- Points randomly distributed
- Within control limits
- No patterns

### Out of Control Signals

1. **Point outside limits**
   - Immediate action required

2. **Run of 7+**
   - Seven points on same side of centerline
   - Indicates shift

3. **Trend of 7+**
   - Seven consecutive points increasing or decreasing
   - Indicates drift

4. **2 of 3 beyond 2σ**
   - Two out of three points beyond 2 standard deviations
   - Warning signal

## Attribute Charts

For counted data (pass/fail, defects, etc.)

- **p-chart**: Proportion defective
- **np-chart**: Number defective
- **c-chart**: Count of defects
- **u-chart**: Defects per unit`,
        duration: 20,
      },
    ],
  });

  const qcQuiz2Questions: QuizQuestion[] = [
    {
      id: '1',
      type: 'multiple_choice',
      question: 'What percentage of data falls within ±3 standard deviations in a normal distribution?',
      options: [
        '68.3%',
        '95.4%',
        '99.7%',
        '100%',
      ],
      correctAnswer: 2,
      explanation: '99.7% of data falls within ±3 standard deviations in a normal distribution (the empirical rule).',
    },
    {
      id: '2',
      type: 'multiple_choice',
      question: 'A Cpk value of 1.33 indicates:',
      options: [
        'Process cannot meet specifications',
        'Process barely meets specifications',
        'Process is capable',
        'Process has too much variation',
      ],
      correctAnswer: 2,
      explanation: 'Cpk ≥ 1.33 indicates a capable process with adequate margin within specification limits.',
    },
    {
      id: '3',
      type: 'true_false',
      question: 'Common cause variation should be eliminated through process adjustments.',
      correctAnswer: false,
      explanation: 'Common cause variation is inherent to the process and cannot be eliminated through adjustments. Only special cause variation should trigger adjustments.',
    },
    {
      id: '4',
      type: 'multiple_choice',
      question: 'On a control chart, seven consecutive points on one side of the centerline indicates:',
      options: [
        'Normal variation',
        'A run (process shift)',
        'Good performance',
        'Random chance',
      ],
      correctAnswer: 1,
      explanation: 'Seven or more consecutive points on one side of the centerline indicates a "run" - a likely shift in the process average.',
    },
    {
      id: '5',
      type: 'multiple_choice',
      question: 'The X-bar chart monitors:',
      options: [
        'Individual measurements',
        'Process variation',
        'Process average (centering)',
        'Defect counts',
      ],
      correctAnswer: 2,
      explanation: 'The X-bar chart monitors the process average (centering). The R-chart monitors process variation.',
    },
  ];

  await prisma.quiz.create({
    data: {
      moduleId: qcModule2.id,
      title: 'SPC Knowledge Check',
      description: 'Test your understanding of Statistical Process Control.',
      questions: JSON.stringify(qcQuiz2Questions),
      passingScore: 80,
      timeLimit: 15,
    },
  });

  // Module 3: Inspection Procedures
  const qcModule3 = await prisma.courseModule.create({
    data: {
      courseId: qcCourse.id,
      order: 3,
      title: 'Inspection Procedures',
      description: 'Practical inspection methods and documentation',
    },
  });

  await prisma.moduleLesson.createMany({
    data: [
      {
        moduleId: qcModule3.id,
        order: 1,
        title: 'First Article Inspection',
        content: `# First Article Inspection (FAI)

First Article Inspection is a comprehensive verification that the production process can produce parts meeting all design requirements.

## Purpose of FAI

- Verify the production process
- Confirm drawing interpretation
- Validate measurement methods
- Document initial capability
- Required by many industries (aerospace, automotive, medical)

## When FAI is Required

- New part numbers
- Engineering changes affecting form/fit/function
- Process changes (new machine, tooling, location)
- After extended production gaps
- Customer request

## AS9102 Requirements

The aerospace standard AS9102 defines:

### Three Forms

**Form 1: Part Number Accountability**
- Part information
- FAI status
- Manufacturing process data

**Form 2: Product Accountability**
- Material/process specs
- Special processes
- Functional testing

**Form 3: Characteristic Accountability**
- All dimensions
- Measured values
- Pass/fail status

## FAI Process

### 1. Planning
- Review drawing completely
- Identify all characteristics
- Determine measurement methods
- Plan inspection sequence

### 2. Measurement
- Measure ALL characteristics
- Use calibrated instruments
- Record actual values
- Note any non-conformances

### 3. Documentation
- Complete all forms
- Attach supporting data
- Include material certifications
- Get required signatures

### 4. Review and Approval
- QE review
- Customer approval (if required)
- Retain records per requirements

## Balloon Drawings

- Number each characteristic on drawing
- Match numbers to Form 3
- Ensures nothing is missed
- Required by AS9102`,
        duration: 15,
      },
      {
        moduleId: qcModule3.id,
        order: 2,
        title: 'In-Process Inspection',
        content: `# In-Process Inspection

In-process inspection catches problems during manufacturing rather than at final inspection.

## Benefits

- Catches defects early
- Reduces scrap and rework
- Provides immediate feedback
- Enables process adjustment
- Lower overall quality costs

## Inspection Points

### Critical Operations
- After operations that can't be reworked
- Before expensive operations
- At assembly points

### Statistical Samples
- Based on process capability
- May be 100%, sampling, or skip-lot
- Documented in control plan

### Operator Self-Inspection
- First piece checks
- Periodic verification
- At setup completion

## First Piece Inspection

Required at:
- Start of each shift
- After tool changes
- After adjustments
- After machine downtime

Process:
1. Set up operation
2. Run first piece
3. Measure all critical dimensions
4. Compare to drawing
5. Document results
6. Get approval to continue

## Control Plans

A control plan defines:
- What to inspect
- When to inspect
- How to inspect
- What instruments to use
- Sample size and frequency
- Reaction plan for failures

## Documentation

For each inspection:
- Date and time
- Operator/inspector ID
- Machine and operation
- Characteristic measured
- Actual value
- Instrument used
- Pass/fail status

## Reaction Plans

When inspection finds non-conformance:
1. **Stop production**
2. **Segregate suspect parts**
3. **Notify supervision**
4. **Investigate root cause**
5. **Implement corrective action**
6. **Verify correction**
7. **Document everything**`,
        duration: 15,
      },
    ],
  });

  const qcQuiz3Questions: QuizQuestion[] = [
    {
      id: '1',
      type: 'multiple_choice',
      question: 'AS9102 Form 3 documents:',
      options: [
        'Part number information',
        'Material specifications',
        'All characteristic measurements',
        'Manufacturing process data',
      ],
      correctAnswer: 2,
      explanation: 'Form 3 (Characteristic Accountability) documents all dimensions with their measured values and pass/fail status.',
    },
    {
      id: '2',
      type: 'true_false',
      question: 'First Article Inspection is only required for new part numbers.',
      correctAnswer: false,
      explanation: 'FAI is required for new parts, engineering changes, process changes, extended production gaps, and customer requests.',
    },
    {
      id: '3',
      type: 'multiple_choice',
      question: 'The purpose of a balloon drawing is to:',
      options: [
        'Make the drawing easier to read',
        'Number characteristics to match Form 3',
        'Indicate critical dimensions only',
        'Show inspection equipment locations',
      ],
      correctAnswer: 1,
      explanation: 'Balloon drawings number each characteristic so they can be matched to the corresponding line on Form 3, ensuring nothing is missed.',
    },
    {
      id: '4',
      type: 'multiple_choice',
      question: 'When a non-conformance is found during inspection, the first action should be:',
      options: [
        'Notify the customer',
        'Stop production',
        'Adjust the machine',
        'Document the finding',
      ],
      correctAnswer: 1,
      explanation: 'The first action is to stop production to prevent making more non-conforming parts. Then segregate, notify, investigate, and document.',
    },
    {
      id: '5',
      type: 'multiple_choice',
      question: 'A control plan defines all of the following EXCEPT:',
      options: [
        'What to inspect',
        'Sample size and frequency',
        'Employee pay rates',
        'Reaction plan for failures',
      ],
      correctAnswer: 2,
      explanation: 'A control plan defines inspection requirements, methods, sampling, and reaction plans - not HR-related information.',
    },
  ];

  await prisma.quiz.create({
    data: {
      moduleId: qcModule3.id,
      title: 'Inspection Procedures Final Quiz',
      description: 'Test your knowledge of inspection procedures and documentation.',
      questions: JSON.stringify(qcQuiz3Questions),
      passingScore: 80,
      timeLimit: 15,
    },
  });

  console.log('Course seeding completed!');
  console.log(`Created ${await prisma.course.count()} courses`);
  console.log(`Created ${await prisma.courseModule.count()} modules`);
  console.log(`Created ${await prisma.moduleLesson.count()} lessons`);
  console.log(`Created ${await prisma.quiz.count()} quizzes`);
}

// Main execution
seedCourses()
  .catch((e) => {
    console.error('Course seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
