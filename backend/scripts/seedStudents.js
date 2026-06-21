const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const User = require('../models/User');

const departments = [
    {
        name: 'Computer Engineering',
        count: 20,
        prefix: 'CE',
        skillPool: ['Java', 'Python', 'C++', 'Data Structures', 'Algorithms', 'Web Development', 'SQL', 'React', 'Node.js', 'Machine Learning']
    },
    {
        name: 'Information Technology',
        count: 20,
        prefix: 'IT',
        skillPool: ['JavaScript', 'TypeScript', 'MongoDB', 'Express', 'AWS', 'Docker', 'Linux', 'Cybersecurity', 'UI/UX', 'Testing']
    },
    {
        name: 'Mechanical Engineering',
        count: 20,
        prefix: 'ME',
        skillPool: ['CAD', 'SolidWorks', 'Thermodynamics', 'Manufacturing', 'AutoCAD', 'Mechanical Design', 'Robotics', 'CAM', 'HVAC', 'Project Management']
    },
    {
        name: 'ENTC',
        count: 20,
        prefix: 'EC',
        skillPool: ['Embedded Systems', 'VLSI', 'Signal Processing', 'Communication', 'IoT', 'Microcontrollers', 'PCB Design', 'DSP', 'Digital Electronics', 'MATLAB']
    },
    {
        name: 'Civil Engineering',
        count: 20,
        prefix: 'CV',
        skillPool: ['AutoCAD', 'Structural Analysis', 'Construction Management', 'Surveying', 'GIS', 'Steel Design', 'Concrete Technology', 'Project Planning', 'Revit', 'Quantity Surveying']
    }
];

const firstNames = ['Aarav', 'Aditi', 'Akash', 'Amaya', 'Ananya', 'Arjun', 'Ashwin', 'Bhavya', 'Chetan', 'Dev', 'Diya', 'Harsh', 'Ishaan', 'Kavya', 'Kunal', 'Mansi', 'Meera', 'Neha', 'Nikhil', 'Nirav', 'Om', 'Pooja', 'Pranav', 'Riya', 'Rohan', 'Sakshi', 'Sanjay', 'Sarthak', 'Shreya', 'Sneha', 'Tanvi', 'Tejas', 'Uday', 'Vaibhav', 'Veda', 'Vikram', 'Yash', 'Zoya'];
const lastNames = ['Agarwal', 'Bhatia', 'Chopra', 'Desai', 'Gupta', 'Iyer', 'Jain', 'Kapoor', 'Kulkarni', 'Malhotra', 'Mehta', 'Nair', 'Patel', 'Rao', 'Sharma', 'Singh', 'Srinivasan', 'Thakur', 'Verma', 'Yadav'];
const companies = ['TCS', 'Infosys', 'Wipro', 'Capgemini', 'Accenture', 'Amazon', 'Microsoft', 'Google', 'Intel', 'L&T', 'Mahindra', 'Oracle'];

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomItem(list) {
    return list[Math.floor(Math.random() * list.length)];
}

function buildStudents() {
    const students = [];
    let index = 1;

    departments.forEach((department) => {
        for (let i = 0; i < department.count; i += 1) {
            const firstName = randomItem(firstNames);
            const lastName = randomItem(lastNames);
            const fullName = `${firstName} ${lastName}`;
            const rollNumber = `${department.prefix}${String(index).padStart(3, '0')}`;
            const cgpa = Number((6.8 + Math.random() * 2.4).toFixed(2));
            const skills = Array.from(new Set([
                randomItem(department.skillPool),
                randomItem(department.skillPool),
                randomItem(department.skillPool),
                randomItem(department.skillPool)
            ]));
            const placedStatus = Math.random() > 0.45;
            const placedCompany = placedStatus ? randomItem(companies) : null;

            students.push({
                fullname: fullName,
                email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${index}@example.com`,
                phone: `98${String(randomInt(10000000, 99999999)).padStart(8, '0')}`,
                password: 'Student@123',
                userType: 'student',
                studentProfile: {
                    rollNumber,
                    college: 'KJ College of Engineering',
                    major: department.name,
                    batch: 2024,
                    cgpa,
                    skills,
                    placedStatus,
                    placedCompany
                }
            });
            index += 1;
        }
    });

    return students;
}

const seedStudents = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✓ Connected to MongoDB');

        await User.deleteMany({ userType: 'student' });
        console.log('✓ Cleared existing student records');

        const students = buildStudents();
        const createdStudents = await User.insertMany(students);
        console.log(`✓ Created ${createdStudents.length} student records`);

        console.log('\n--- Student Database Summary ---');
        const allStudents = await User.find({ userType: 'student' }).select('fullname studentProfile.rollNumber studentProfile.major studentProfile.cgpa studentProfile.placedStatus');
        allStudents.forEach((s) => {
            const placed = s.studentProfile.placedStatus ? '✓ Placed' : '✗ Unplaced';
            console.log(`${s.studentProfile.rollNumber} | ${s.fullname} | ${s.studentProfile.major} | CGPA: ${s.studentProfile.cgpa} | ${placed}`);
        });

        console.log('\n✓ Database seeding completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('✗ Error seeding database:', error.message);
        process.exit(1);
    }
};

seedStudents();
