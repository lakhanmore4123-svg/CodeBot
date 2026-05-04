-- ============================================================
--  CODEBOT 2.0  — Complete Database Setup
--  Run this file in MySQL as root (or any user with CREATE privileges)
--  Usage:  mysql -u root -p < database/schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS chatbot2
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE chatbot2;

-- ── 1. USERS ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id       BIGINT       NOT NULL AUTO_INCREMENT,
  username VARCHAR(255) NOT NULL,
  email    VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255),
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── 2. USER_PROCESS (progress tracking) ─────────────────────
CREATE TABLE IF NOT EXISTS user_process (
  id             BIGINT NOT NULL AUTO_INCREMENT,
  user_id        BIGINT UNIQUE,
  current_topic  VARCHAR(255),
  progress_step  INT DEFAULT 0,
  last_question  VARCHAR(255),
  PRIMARY KEY (id),
  CONSTRAINT fk_up_user FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── 3. CHAT_MESSAGES ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS chat_messages (
  id           BIGINT        NOT NULL AUTO_INCREMENT,
  user_id      BIGINT,
  user_message TEXT,
  bot_reply    TEXT,
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_cm_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── 4. QUESTION_FREQUENCY ───────────────────────────────────
CREATE TABLE IF NOT EXISTS question_frequency (
  id        BIGINT       NOT NULL AUTO_INCREMENT,
  question  VARCHAR(255),
  frequency INT          NOT NULL DEFAULT 0,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── 5. JAVA_KNOWLEDGE (knowledge base) ──────────────────────
CREATE TABLE IF NOT EXISTS java_knowledge (
  id           BIGINT NOT NULL AUTO_INCREMENT,
  question     VARCHAR(500),
  answer       TEXT,
  example_code TEXT,
  PRIMARY KEY (id),
  FULLTEXT KEY ft_question (question)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ── 6. DAILY ACTIVITY (heatmap) ─────────────────────────────
CREATE TABLE IF NOT EXISTS daily_activity (
  id            BIGINT  NOT NULL AUTO_INCREMENT,
  user_id       BIGINT  NOT NULL,
  activity_date DATE    NOT NULL,
  message_count INT     NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY uq_user_date (user_id, activity_date),
  KEY idx_da_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── 7. USER LANGUAGE PROGRESS ───────────────────────────────
CREATE TABLE IF NOT EXISTS user_language_progress (
  id               BIGINT      NOT NULL AUTO_INCREMENT,
  user_id          BIGINT      NOT NULL,
  language         VARCHAR(50) NOT NULL,
  progress_percent INT         NOT NULL DEFAULT 0,
  questions_asked  INT         NOT NULL DEFAULT 0,
  last_updated     DATE,
  PRIMARY KEY (id),
  UNIQUE KEY uq_user_lang (user_id, language)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
--  SEED DATA — Java Knowledge Base
-- ============================================================
INSERT INTO java_knowledge (question, answer, example_code) VALUES

-- OOP
('what is oop',
 'OOP (Object-Oriented Programming) is a programming paradigm based on the concept of objects that contain data (fields) and code (methods). The four pillars are:\n1. **Encapsulation** – bundling data and methods together\n2. **Inheritance** – a class inherits properties from another\n3. **Polymorphism** – one interface, many implementations\n4. **Abstraction** – hiding internal details',
 'class Animal {\n    String name;\n    void speak() { System.out.println("..."); }\n}\nclass Dog extends Animal {\n    void speak() { System.out.println("Woof!"); }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Animal a = new Dog();\n        a.speak(); // Woof!\n    }\n}'),

('what is encapsulation',
 'Encapsulation is the practice of wrapping data (variables) and methods together inside a class and restricting direct access using access modifiers (private, protected, public). Getters and setters provide controlled access.',
 'public class BankAccount {\n    private double balance;\n    public double getBalance() { return balance; }\n    public void deposit(double amount) {\n        if (amount > 0) balance += amount;\n    }\n}'),

('what is inheritance',
 'Inheritance allows a class (child/subclass) to acquire properties and behaviours of another class (parent/superclass) using the `extends` keyword. It promotes code reuse.',
 'class Vehicle {\n    int speed;\n    void move() { System.out.println("Moving at " + speed); }\n}\nclass Car extends Vehicle {\n    String brand;\n}\npublic class Main {\n    public static void main(String[] args) {\n        Car c = new Car();\n        c.brand = "Toyota"; c.speed = 120;\n        c.move();\n    }\n}'),

('what is polymorphism',
 'Polymorphism means "many forms". In Java it appears as:\n- **Compile-time (overloading)** – same method name, different parameters\n- **Runtime (overriding)** – subclass provides its own implementation of a parent method',
 '// Method Overloading\nclass MathUtils {\n    int add(int a, int b) { return a + b; }\n    double add(double a, double b) { return a + b; }\n}\n// Method Overriding\nclass Shape { void draw() { System.out.println("Shape"); } }\nclass Circle extends Shape { void draw() { System.out.println("Circle"); } }'),

('what is abstraction',
 'Abstraction hides implementation details and shows only the essential features. Achieved via abstract classes and interfaces.',
 'abstract class Shape {\n    abstract double area();\n    void display() { System.out.println("Area: " + area()); }\n}\nclass Circle extends Shape {\n    double r;\n    Circle(double r) { this.r = r; }\n    double area() { return Math.PI * r * r; }\n}'),

-- Data Structures
('what is an array',
 'An array is a fixed-size, ordered collection of elements of the same data type stored in contiguous memory locations. Arrays are zero-indexed in Java.',
 'int[] nums = {10, 20, 30, 40, 50};\nSystem.out.println(nums[0]); // 10\nSystem.out.println(nums.length); // 5\n// Traverse\nfor (int n : nums) System.out.println(n);'),

('what is arraylist',
 'ArrayList is a resizable array implementation of the List interface in Java. Unlike arrays, it can grow and shrink dynamically. Found in java.util package.',
 'import java.util.ArrayList;\npublic class Main {\n    public static void main(String[] args) {\n        ArrayList<String> list = new ArrayList<>();\n        list.add("Java"); list.add("Python"); list.add("C++");\n        list.remove("Python");\n        System.out.println(list); // [Java, C++]\n    }\n}'),

('what is linkedlist',
 'LinkedList is a doubly-linked list implementation. Each node holds data and pointers to the previous and next nodes. Good for frequent insertions/deletions.',
 'import java.util.LinkedList;\npublic class Main {\n    public static void main(String[] args) {\n        LinkedList<Integer> ll = new LinkedList<>();\n        ll.add(1); ll.add(2); ll.addFirst(0);\n        System.out.println(ll); // [0, 1, 2]\n    }\n}'),

('what is a stack',
 'A Stack is a LIFO (Last In First Out) data structure. The last element added is the first to be removed. Java provides java.util.Stack.',
 'import java.util.Stack;\npublic class Main {\n    public static void main(String[] args) {\n        Stack<Integer> s = new Stack<>();\n        s.push(10); s.push(20); s.push(30);\n        System.out.println(s.pop());  // 30\n        System.out.println(s.peek()); // 20\n    }\n}'),

('what is a queue',
 'A Queue is a FIFO (First In First Out) data structure. Java provides the Queue interface and implementations like LinkedList and PriorityQueue.',
 'import java.util.LinkedList;\nimport java.util.Queue;\npublic class Main {\n    public static void main(String[] args) {\n        Queue<String> q = new LinkedList<>();\n        q.offer("A"); q.offer("B"); q.offer("C");\n        System.out.println(q.poll()); // A\n        System.out.println(q.peek()); // B\n    }\n}'),

('what is a hashmap',
 'HashMap stores key-value pairs. It does not maintain insertion order and allows one null key. Average O(1) for get/put.',
 'import java.util.HashMap;\npublic class Main {\n    public static void main(String[] args) {\n        HashMap<String,Integer> scores = new HashMap<>();\n        scores.put("Alice", 95);\n        scores.put("Bob", 88);\n        System.out.println(scores.get("Alice")); // 95\n        scores.forEach((k,v) -> System.out.println(k + ": " + v));\n    }\n}'),

-- Algorithms
('what is bubble sort',
 'Bubble Sort repeatedly compares adjacent elements and swaps them if they are in the wrong order. Time complexity: O(n²). Space: O(1). Simple but inefficient for large datasets.',
 'public class BubbleSort {\n    static void sort(int[] arr) {\n        int n = arr.length;\n        for (int i = 0; i < n-1; i++)\n            for (int j = 0; j < n-i-1; j++)\n                if (arr[j] > arr[j+1]) {\n                    int tmp = arr[j]; arr[j] = arr[j+1]; arr[j+1] = tmp;\n                }\n    }\n    public static void main(String[] args) {\n        int[] a = {64,34,25,12,22,11,90};\n        sort(a);\n        for (int x : a) System.out.print(x+" ");\n    }\n}'),

('what is binary search',
 'Binary Search finds an element in a **sorted** array by repeatedly halving the search range. Time complexity: O(log n).',
 'public class BinarySearch {\n    static int search(int[] arr, int target) {\n        int lo = 0, hi = arr.length - 1;\n        while (lo <= hi) {\n            int mid = (lo + hi) / 2;\n            if (arr[mid] == target) return mid;\n            else if (arr[mid] < target) lo = mid + 1;\n            else hi = mid - 1;\n        }\n        return -1;\n    }\n    public static void main(String[] args) {\n        int[] arr = {1,3,5,7,9,11};\n        System.out.println(search(arr, 7)); // 3\n    }\n}'),

('what is recursion',
 'Recursion is when a method calls itself to solve a smaller version of the same problem. Every recursive method must have a base case to stop infinite calls.',
 'public class Factorial {\n    static int factorial(int n) {\n        if (n == 0 || n == 1) return 1; // base case\n        return n * factorial(n - 1);    // recursive call\n    }\n    public static void main(String[] args) {\n        System.out.println(factorial(5)); // 120\n    }\n}'),

-- Java Specifics
('what is interface',
 'An interface is a contract that defines abstract methods a class must implement. Java supports multiple interface implementation (unlike classes).',
 'interface Drawable {\n    void draw();\n    default void show() { System.out.println("Showing..."); }\n}\nclass Circle implements Drawable {\n    public void draw() { System.out.println("Drawing circle"); }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Drawable d = new Circle();\n        d.draw(); d.show();\n    }\n}'),

('what is exception handling',
 'Exception handling in Java manages runtime errors using try-catch-finally blocks. It prevents program crashes and allows graceful error recovery.',
 'public class Main {\n    public static void main(String[] args) {\n        try {\n            int result = 10 / 0;\n        } catch (ArithmeticException e) {\n            System.out.println("Error: " + e.getMessage());\n        } finally {\n            System.out.println("Always executes");\n        }\n    }\n}'),

('what is string',
 'String in Java is an immutable sequence of characters. It is a class, not a primitive type. Strings are stored in the String Pool for memory efficiency.',
 'public class Main {\n    public static void main(String[] args) {\n        String s = "Hello, World!";\n        System.out.println(s.length());       // 13\n        System.out.println(s.toUpperCase());  // HELLO, WORLD!\n        System.out.println(s.substring(0,5)); // Hello\n        System.out.println(s.contains("World")); // true\n        System.out.println(s.replace("World","Java")); // Hello, Java!\n    }\n}'),

('what is constructor',
 'A constructor is a special method called automatically when an object is created. It has the same name as the class and no return type.',
 'class Student {\n    String name;\n    int age;\n    // Parameterized constructor\n    Student(String name, int age) {\n        this.name = name;\n        this.age  = age;\n    }\n    void display() {\n        System.out.println(name + " is " + age + " years old");\n    }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Student s = new Student("Alice", 20);\n        s.display();\n    }\n}'),

('what is static',
 'The `static` keyword means the member belongs to the class rather than any specific instance. Static fields are shared across all objects; static methods can be called without creating an object.',
 'class Counter {\n    static int count = 0;\n    Counter() { count++; }\n    static int getCount() { return count; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        new Counter(); new Counter(); new Counter();\n        System.out.println(Counter.getCount()); // 3\n    }\n}'),

('what is multithreading',
 'Multithreading allows concurrent execution of two or more threads. In Java, threads are created by extending Thread or implementing Runnable.',
 'class MyThread extends Thread {\n    public void run() {\n        for (int i = 1; i <= 3; i++)\n            System.out.println(getName() + " - " + i);\n    }\n}\npublic class Main {\n    public static void main(String[] args) {\n        new MyThread().start();\n        new MyThread().start();\n    }\n}'),

('what is lambda',
 'Lambda expressions (Java 8+) are anonymous functions that implement a functional interface. They make code more concise, especially with the Streams API.',
 'import java.util.*;\nimport java.util.stream.*;\npublic class Main {\n    public static void main(String[] args) {\n        List<Integer> nums = Arrays.asList(5,3,8,1,9,2);\n        List<Integer> sorted = nums.stream()\n            .filter(n -> n > 3)\n            .sorted()\n            .collect(Collectors.toList());\n        System.out.println(sorted); // [5, 8, 9]\n    }\n}'),

('what is spring boot',
 'Spring Boot is an opinionated framework that simplifies building production-ready Spring applications. It provides auto-configuration, embedded servers (Tomcat), and starter dependencies.',
 '// 1. Add spring-boot-starter-web to pom.xml\n// 2. Create application:\n@SpringBootApplication\npublic class Application {\n    public static void main(String[] args) {\n        SpringApplication.run(Application.class, args);\n    }\n}\n// 3. Create a REST controller:\n@RestController\npublic class HelloController {\n    @GetMapping("/hello")\n    public String hello() { return "Hello, Spring Boot!"; }\n}'),

('what is jwt',
 'JWT (JSON Web Token) is a compact, URL-safe token used for authentication. It consists of three parts: Header.Payload.Signature, all Base64-encoded.',
 '// Spring Boot JWT filter example\npublic class JwtFilter extends OncePerRequestFilter {\n    protected void doFilterInternal(HttpServletRequest req,\n        HttpServletResponse res, FilterChain chain) throws ... {\n        String header = req.getHeader("Authorization");\n        if (header != null && header.startsWith("Bearer ")) {\n            String token = header.substring(7);\n            // validate token and set auth in SecurityContext\n        }\n        chain.doFilter(req, res);\n    }\n}');

-- ============================================================
--  Verify
-- ============================================================
SELECT CONCAT('✅ java_knowledge rows: ', COUNT(*)) AS status FROM java_knowledge;
SELECT CONCAT('✅ Database setup complete for chatbot2') AS message;
