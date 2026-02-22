package org.example.rtd.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "students")
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String department;
    private int marks;
    private String semester;

    public Student() {}

    public Student(Long id, String name, String department, int marks, String semester) {
        this.id = id;
        this.name = name;
        this.department = department;
        this.marks = marks;
        this.semester = semester;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public int getMarks() { return marks; }
    public void setMarks(int marks) { this.marks = marks; }

    public String getSemester() { return semester; }
    public void setSemester(String semester) { this.semester = semester; }
}