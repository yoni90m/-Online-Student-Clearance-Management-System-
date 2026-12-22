package edu.dbu.clearance.config;

import edu.dbu.clearance.entity.*;
import edu.dbu.clearance.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final DepartmentRepository deptRepo;
    private final DepartmentOfficerRepository officerRepo;
    private final StudentRepository studentRepo;
    private final UserAccountRepository userRepo;
    private final ClearanceRequestRepository clearanceRepo;
    private final LentMaterialRepository materialRepo;
    private final NotificationRepository notifRepo;
    private final ActivityLogRepository activityRepo;
    private final CollegeRepository collegeRepo;
    private final AcademicDepartmentRepository academicDeptRepo;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
            DepartmentRepository deptRepo,
            DepartmentOfficerRepository officerRepo,
            StudentRepository studentRepo,
            UserAccountRepository userRepo,
            ClearanceRequestRepository clearanceRepo,
            LentMaterialRepository materialRepo,
            NotificationRepository notifRepo,
            ActivityLogRepository activityRepo,
            CollegeRepository collegeRepo,
            AcademicDepartmentRepository academicDeptRepo,
            PasswordEncoder passwordEncoder) {
        this.deptRepo = deptRepo;
        this.officerRepo = officerRepo;
        this.studentRepo = studentRepo;
        this.userRepo = userRepo;
        this.clearanceRepo = clearanceRepo;
        this.materialRepo = materialRepo;
        this.notifRepo = notifRepo;
        this.activityRepo = activityRepo;
        this.collegeRepo = collegeRepo;
        this.academicDeptRepo = academicDeptRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedAcademicColleges();
        if (deptRepo.count() > 0) return;

        List<Department> depts = deptRepo.saveAll(List.of(
                makeDept("LIB", "DBU Main Library", "W/ro Tigist Bekele", "library@dbu.edu.et", "Main Knowledge Center, Ground Floor", "Verifies return of borrowed textbooks, thesis copies, and overdue library fines."),
                makeDept("FIN", "Finance & Student Billing", "Ato Dawit Mekonnen", "finance@dbu.edu.et", "Administration Building, Room 104", "Confirms settlement of cost-sharing agreements, tuition, and lab breakage fees."),
                makeDept("REG", "Office of the Registrar", "Dr. Tilahun Worku", "registrar@dbu.edu.et", "Main Registrar Complex, Window 3", "Audits academic records, senior essay/thesis submission, and credit completion."),
                makeDept("DRM", "Student Dormitory & Housing", "Ato Yohannes Alemu", "dormitory@dbu.edu.et", "Student Dormitory Block A, Warden Office", "Verifies dorm room key handover, mattress/locker inventory, and room condition."),
                makeDept("ICT", "ICT Directorate & University ID", "Eng. Hanna Girma", "ict@dbu.edu.et", "DBU ICT Center, Level 2", "Deactivates student smart ID cards and verifies loaned lab/network equipment."),
                makeDept("CAF", "Student Cafeteria & Services", "W/ro Mekdes Hailu", "studentservices@dbu.edu.et", "Student Dining & Union Complex, Room 12", "Clears meal card accounts, sports gear loans, and student union property."),
                makeDept("BKS", "DBU Book Store", "Ato Girma Tesfaye", "bookstore@dbu.edu.et", "Central Textbook Store, Block B", "Records course textbooks and reference modules lent to students.")
        ));

        Department lib = depts.get(0);
        Department fin = depts.get(1);
        Department reg = depts.get(2);
        Department drm = depts.get(3);
        Department ict = depts.get(4);
        Department caf = depts.get(5);
        Department bks = depts.get(6);

        officerRepo.saveAll(List.of(
                makeOfficer("DBU2501001", "Tigist Bekele", "officer.library@dbu.edu.et", lib, "+251 11 681 5401"),
                makeOfficer("DBU2501002", "Dawit Mekonnen", "officer.finance@dbu.edu.et", fin, "+251 11 681 5402"),
                makeOfficer("DBU2501003", "Dr. Tilahun Worku", "officer.registrar@dbu.edu.et", reg, "+251 11 681 5403"),
                makeOfficer("DBU2501004", "Yohannes Alemu", "officer.dormitory@dbu.edu.et", drm, "+251 11 681 5404"),
                makeOfficer("DBU2501005", "Hanna Girma", "officer.ict@dbu.edu.et", ict, "+251 11 681 5405"),
                makeOfficer("DBU2501006", "Mekdes Hailu", "officer.cafeteria@dbu.edu.et", caf, "+251 11 681 5406"),
                makeOfficer("DBU2501007", "Girma Tesfaye", "officer.bookstore@dbu.edu.et", bks, "+251 11 681 5407")
        ));

        studentRepo.saveAll(List.of(
                makeStudent("DBU1501580", "Selamawit", "Tadesse", "Female", "selamawit.tadesse@student.dbu.edu.et", "+251 91 234 5678", "College of Computing", "Software Engineering", "B.Sc. Software Engineering", "Year 4 (Graduating)", "2025/2026", "DBU Main University, Block 14 Room 208"),
                makeStudent("DBU1501581", "Abebe", "Kebede", "Male", "abebe.kebede@student.dbu.edu.et", "+251 92 442 1934", "College of Business & Economics", "Accounting & Finance", "B.A. Accounting & Finance", "Year 4 (Graduating)", "2025/2026", "Debre Berhan, Kebele 04"),
                makeStudent("DBU1607550", "Biniyam", "Tesfaye", "Male", "biniyam.tesfaye@student.dbu.edu.et", "+251 93 731 5520", "College of Health Science", "Public Health", "B.Sc. Public Health", "Year 3", "2025/2026", "DBU University Dormitory, Block 08"),
                makeStudent("DBU1506310", "Bereket", "Assefa", "Male", "bereket.assefa@student.dbu.edu.et", "+251 91 619 3302", "College of Engineering", "Civil Engineering", "B.Sc. Civil Engineering", "Year 5 (Graduating)", "2025/2026", "DBU Main University, Block 03 Room 112"),
                makeStudent("DBU1508840", "Rahel", "Desta", "Female", "rahel.desta@student.dbu.edu.et", "+251 94 390 7122", "College of Social Science & Humanities", "Civics & Ethical Studies", "B.A. Civics & Ethical Studies", "Year 4 (Graduating)", "2025/2026", "Debre Berhan, Kebele 07")
        ));

        // Seed User Accounts (BCrypt hashed)
        String adminPwd = passwordEncoder.encode("Admin@2026");
        String officerPwd = passwordEncoder.encode("Officer@2026");
        String studentPwd = passwordEncoder.encode("Student@2026");

        userRepo.saveAll(List.of(
                makeUser("DBU3501001", "admin.dbu", "admin@dbu.edu.et", "Dr. Mulugeta Bekele", adminPwd, "ADMIN", null, "DBU ICT & Registrar Office"),
                makeUser("DBU1501580", "selamawit.tadesse", "selamawit.tadesse@student.dbu.edu.et", "Selamawit Tadesse", studentPwd, "STUDENT", null, "College of Computing"),
                makeUser("DBU1501581", "abebe.kebede", "abebe.kebede@student.dbu.edu.et", "Abebe Kebede", studentPwd, "STUDENT", null, "College of Business & Economics"),
                makeUser("DBU2501004", "officer.dormitory", "officer.dormitory@dbu.edu.et", "Yohannes Alemu", officerPwd, "DEPARTMENT_OFFICER", drm.getId(), drm.getName()),
                makeUser("DBU2501001", "officer.library", "officer.library@dbu.edu.et", "Tigist Bekele", officerPwd, "DEPARTMENT_OFFICER", lib.getId(), lib.getName()),
                makeUser("DBU2501002", "officer.finance", "officer.finance@dbu.edu.et", "Dawit Mekonnen", officerPwd, "DEPARTMENT_OFFICER", fin.getId(), fin.getName()),
                makeUser("DBU2501003", "officer.registrar", "officer.registrar@dbu.edu.et", "Dr. Tilahun Worku", officerPwd, "DEPARTMENT_OFFICER", reg.getId(), reg.getName()),
                makeUser("DBU2501005", "officer.ict", "officer.ict@dbu.edu.et", "Hanna Girma", officerPwd, "DEPARTMENT_OFFICER", ict.getId(), ict.getName()),
                makeUser("DBU2501006", "officer.cafeteria", "officer.cafeteria@dbu.edu.et", "Mekdes Hailu", officerPwd, "DEPARTMENT_OFFICER", caf.getId(), caf.getName()),
                makeUser("DBU2501007", "officer.bookstore", "officer.bookstore@dbu.edu.et", "Girma Tesfaye", officerPwd, "DEPARTMENT_OFFICER", bks.getId(), bks.getName())
        ));

        // Sample Clearance Request #1 (In progress with Dormitory rejection)
        ClearanceRequest req1 = new ClearanceRequest();
        req1.setReferenceNo("CLR-2026-5001");
        req1.setStudentId("DBU1501580");
        req1.setStudentName("Selamawit Tadesse");
        req1.setProgram("B.Sc. Software Engineering");
        req1.setFaculty("College of Computing");
        req1.setReason("Graduation Clearance");
        req1.setAcademicSession("2025/2026");
        req1.setSubmittedAt("2026-11-24 09:15");
        req1.setNotes("Final year software project bound copy submitted.");
        req1.setOverallStatus("Pending");
        req1.setDepartmentReviews(List.of(
                makeReview(req1, lib, "Approved", "Tigist Bekele", "2026-11-25 11:20", "All borrowed books returned."),
                makeReview(req1, fin, "Approved", "Dawit Mekonnen", "2026-11-26 14:05", "Cost-sharing verified."),
                makeReview(req1, reg, "Pending", "Dr. Tilahun Worku", null, "Final transcript audit in progress."),
                makeReview(req1, drm, "Rejected", "Yohannes Alemu", "2026-11-27 10:40", "Block 14 Room 208 locker padlock and spare key unreturned."),
                makeReview(req1, ict, "Approved", "Hanna Girma", "2026-11-26 16:30", "University ID verified."),
                makeReview(req1, caf, "Pending", "Mekdes Hailu", null, "Awaiting meal card deactivation."),
                makeReview(req1, bks, "Approved", "Girma Tesfaye", "2026-11-25 16:00", "Book Store modules returned.")
        ));
        clearanceRepo.save(req1);

        // Sample Clearance Request #2 (Fully Cleared)
        ClearanceRequest req2 = new ClearanceRequest();
        req2.setReferenceNo("CLR-2026-5002");
        req2.setStudentId("DBU1501581");
        req2.setStudentName("Abebe Kebede");
        req2.setProgram("B.A. Accounting & Finance");
        req2.setFaculty("College of Business & Economics");
        req2.setReason("Graduation Clearance");
        req2.setAcademicSession("2025/2026");
        req2.setSubmittedAt("2026-11-18 10:00");
        req2.setNotes("All obligations settled.");
        req2.setOverallStatus("Fully Cleared");
        req2.setCertificateNo("DBU-CERT-2026-1501");
        req2.setRegistrarArchived(true);
        req2.setDepartmentReviews(depts.stream()
                .map(d -> makeReview(req2, d, "Approved", d.getHeadName(), "2026-11-21 15:00", "Cleared."))
                .toList());
        clearanceRepo.save(req2);

        // Sample Lent Materials & Department Obligations
        materialRepo.saveAll(List.of(
                makeMaterial(drm, "DBU1501580", "Selamawit Tadesse", "DRM-KEY-208", "Block 14 Room 208 Locker Padlock & Spare Key", "2025-10-12", "Unreturned", true, "Must be returned to proctor."),
                makeMaterial(lib, "DBU1506310", "Bereket Assefa", "LIB-BK-4419", "Structural Design Handbook (4th Ed.)", "2026-09-18", "Fine Due", true, "150 ETB overdue fine unpaid."),
                makeMaterial(fin, "DBU1506310", "Bereket Assefa", "FIN-LAB-2026", "Civil Lab Breakage & Tuition Balance", "2026-10-05", "Unpaid", true, "320 ETB lab fee pending settlement."),
                makeMaterial(ict, "DBU1607550", "Biniyam Tesfaye", "ICT-CRD-0755", "DBU Smart University ID & Lab Token", "2023-10-15", "Unreturned", false, "Pending card surrender at ICT Center."),
                makeMaterial(caf, "DBU1501580", "Selamawit Tadesse", "CAF-CRD-0418", "Student Meal Card & Tray Token", "2022-10-08", "Unreturned", false, "Awaiting meal card surrender."),
                makeMaterial(bks, "DBU1501580", "Selamawit Tadesse", "BKS-MOD-204", "Operating Systems Course Textbook", "2025-10-20", "Returned", true, "Returned in good condition.")
        ));

        notifRepo.saveAll(List.of(
                makeNotif("DBU1501580", "Student Dormitory & Housing Rejected Your Step", "Block 14 Room 208 locker padlock and spare key have not been returned.", "Rejected", "2026-11-27 10:40", false),
                makeNotif("DBU1501580", "ICT Directorate & University ID Approved", "University ID verified.", "Approved", "2026-11-26 16:30", false)
        ));

        activityRepo.saveAll(List.of(
                makeActivity("Yohannes Alemu (Dormitory)", "Rejected clearance step for Selamawit Tadesse (DBU1501580)", "Rejected", "2026-11-27 10:40"),
                makeActivity("DBU Registrar System", "Issued Final Certificate DBU-CERT-2026-1501 to Abebe Kebede", "Fully Cleared", "2026-11-21 15:05")
        ));
    }

    private void seedAcademicColleges() {
        if (collegeRepo.count() > 0) return;

        saveCollegeWithDepartments("College of Natural and Computational Sciences",
                "Natural and computational science programs at Debre Berhan University.",
                List.of());
        saveCollegeWithDepartments("College of Social Sciences and Humanities",
                "Social science, humanities, and legal studies.",
                List.of("Law", "Civics & Ethical Studies"));
        saveCollegeWithDepartments("College of Engineering",
                "Engineering and applied technology programs.",
                List.of(
                        "Civil Engineering",
                        "Electrical and Computer Engineering",
                        "Mechanical Engineering",
                        "Chemical Engineering",
                        "Food Engineering",
                        "Industrial Engineering",
                        "Surveying Engineering",
                        "Construction Technology and Management",
                        "Geology"
                ));
        saveCollegeWithDepartments("College of Business and Economics",
                "Business, finance, economics, and management programs.",
                List.of(
                        "Economics",
                        "Accounting and Finance",
                        "Management",
                        "Tourism and Hospitality Management",
                        "Marketing Management",
                        "Logistics and Supply Chain Management"
                ));
        saveCollegeWithDepartments("College of Computing",
                "Computing, software, and data science programs.",
                List.of(
                        "Software Engineering",
                        "Computer Science",
                        "Information Technology",
                        "Information Systems",
                        "Data Science"
                ));
        saveCollegeWithDepartments("College of Education",
                "Teacher education and pedagogical sciences.",
                List.of());
        saveCollegeWithDepartments("College of Agriculture and Natural Resource Sciences (COANRS)",
                "Agricultural and natural resource management programs.",
                List.of(
                        "Animal Science",
                        "Biotechnology",
                        "Horticulture",
                        "Plant Science",
                        "Natural Resource Management",
                        "Agricultural Economics"
                ));
        saveCollegeWithDepartments("College of Medicine and Health Sciences",
                "Medicine and public health programs.",
                List.of("Public Health"));
    }

    private void saveCollegeWithDepartments(String collegeName, String description, List<String> deptNames) {
        College college = new College();
        college.setName(collegeName);
        college.setDescription(description);
        College savedCollege = collegeRepo.save(college);
        for (String deptName : deptNames) {
            AcademicDepartment d = new AcademicDepartment();
            d.setName(deptName);
            d.setCollege(savedCollege);
            academicDeptRepo.save(d);
        }
    }

    private Department makeDept(String code, String name, String head, String email, String loc, String desc) {
        Department d = new Department();
        d.setCode(code); d.setName(name); d.setHeadName(head); d.setEmail(email); d.setLocation(loc); d.setDescription(desc);
        return d;
    }

    private DepartmentOfficer makeOfficer(String staffId, String name, String email, Department dept, String phone) {
        DepartmentOfficer o = new DepartmentOfficer();
        o.setStaffId(staffId); o.setFullName(name); o.setEmail(email); o.setDepartmentId(dept.getId()); o.setDepartmentName(dept.getName()); o.setPhone(phone);
        return o;
    }

    private Student makeStudent(String id, String first, String last, String sex, String email, String phone, String faculty, String dept, String program, String year, String studyYear, String addr) {
        Student s = new Student();
        s.setStudentId(id); s.setFirstName(first); s.setLastName(last); s.setFullName(first + " " + last);
        s.setSex(sex); s.setEmail(email); s.setPhone(phone); s.setFaculty(faculty); s.setDepartment(dept);
        s.setProgram(program); s.setClassYear(year); s.setAcademicYear(year); s.setStudyAcademicYear(studyYear);
        s.setGraduationClass("2026"); s.setAddress(addr); s.setCreatedAt("2022-10-05");
        return s;
    }

    private UserAccount makeUser(String identifier, String username, String email, String fullName, String hash, String role, Long deptId, String deptName) {
        UserAccount u = new UserAccount();
        u.setIdentifier(identifier); u.setUsername(username); u.setEmail(email); u.setFullName(fullName); u.setPasswordHash(hash);
        u.setRole(role); u.setDepartmentId(deptId); u.setDepartmentName(deptName);
        return u;
    }

    private DepartmentReview makeReview(ClearanceRequest req, Department d, String status, String officer, String time, String comment) {
        DepartmentReview r = new DepartmentReview();
        r.setClearanceRequest(req); r.setDepartmentId(d.getId()); r.setDepartmentName(d.getName());
        r.setStatus(status); r.setOfficerName(officer); r.setReviewedAt(time); r.setComment(comment);
        return r;
    }

    private LentMaterial makeMaterial(Department d, String stuId, String stuName, String code, String item, String date, String status, boolean synced, String notes) {
        LentMaterial m = new LentMaterial();
        m.setDepartmentId(d.getId()); m.setDepartmentName(d.getName()); m.setStudentId(stuId); m.setStudentName(stuName);
        m.setItemCode(code); m.setItemName(item); m.setLentDate(date); m.setStatus(status); m.setSyncedToCentral(synced); m.setNotes(notes);
        return m;
    }

    private Notification makeNotif(String stuId, String title, String msg, String type, String time, boolean read) {
        Notification n = new Notification();
        n.setStudentId(stuId); n.setTitle(title); n.setMessage(msg); n.setType(type); n.setCreatedAt(time); n.setRead(read);
        return n;
    }

    private ActivityLog makeActivity(String actor, String action, String status, String time) {
        ActivityLog a = new ActivityLog();
        a.setActor(actor); a.setAction(action); a.setStatus(status); a.setTime(time);
        return a;
    }
}
