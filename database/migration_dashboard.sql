-- ============================================================
--  CODEBOT 2.0  —  Dashboard Migration + Knowledge Expansion
--  Run AFTER the original schema.sql
--  Usage:  mysql -u root -p chatbot2 < database/migration_dashboard.sql
-- ============================================================

USE chatbot2;

-- ── 1. DAILY ACTIVITY (heatmap) ─────────────────────────────
CREATE TABLE IF NOT EXISTS daily_activity (
  id            BIGINT      NOT NULL AUTO_INCREMENT,
  user_id       BIGINT      NOT NULL,
  activity_date DATE        NOT NULL,
  message_count INT         NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY uq_user_date (user_id, activity_date),
  KEY idx_da_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── 2. USER LANGUAGE PROGRESS ───────────────────────────────
CREATE TABLE IF NOT EXISTS user_language_progress (
  id               BIGINT       NOT NULL AUTO_INCREMENT,
  user_id          BIGINT       NOT NULL,
  language         VARCHAR(50)  NOT NULL,
  progress_percent INT          NOT NULL DEFAULT 0,
  questions_asked  INT          NOT NULL DEFAULT 0,
  last_updated     DATE,
  PRIMARY KEY (id),
  UNIQUE KEY uq_user_lang (user_id, language)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
--  EXPANDED JAVA KNOWLEDGE BASE
-- ============================================================

-- Remove old basic entries so we can replace with richer ones
TRUNCATE TABLE java_knowledge;

INSERT INTO java_knowledge (question, answer, example_code) VALUES

-- ════════════════════════════════════
--  JAVA — CORE FUNDAMENTALS
-- ════════════════════════════════════
('what is java',
'Java is a high-level, class-based, object-oriented programming language designed to have as few implementation dependencies as possible. Key features:\n- **Platform independent** – Write Once, Run Anywhere (JVM)\n- **Object-oriented** – Everything is an object\n- **Strongly typed** – All variables must be declared\n- **Garbage collected** – Automatic memory management\n- **Multithreaded** – Built-in threading support\n\nJava is used for web apps, Android, enterprise software, and more.',
'public class HelloWorld {\n    public static void main(String[] args) {\n        System.out.println("Hello, Java!");\n        System.out.println("Java version: " + System.getProperty("java.version"));\n    }\n}'),

('what is jvm',
'JVM (Java Virtual Machine) is an abstract computing machine that enables Java programs to run on any device. It converts bytecode (.class files) into machine-specific instructions.\n\nJVM Components:\n- **Class Loader** – loads .class files\n- **Bytecode Verifier** – checks code safety\n- **Interpreter / JIT** – executes bytecode\n- **Garbage Collector** – frees unused memory\n- **Runtime Data Areas** – heap, stack, method area',
'// Java code → Compiler → Bytecode (.class) → JVM → Machine code\n// Each OS has its own JVM but the .class file stays the same\npublic class JvmDemo {\n    public static void main(String[] args) {\n        Runtime rt = Runtime.getRuntime();\n        System.out.println("Available processors: " + rt.availableProcessors());\n        System.out.println("Max memory (MB): " + rt.maxMemory() / 1024 / 1024);\n    }\n}'),

('what is oop',
'OOP (Object-Oriented Programming) organises code around objects rather than actions. The four pillars are:\n1. **Encapsulation** – bundle data + methods, restrict direct access\n2. **Inheritance** – child class inherits from parent\n3. **Polymorphism** – one interface, many forms\n4. **Abstraction** – hide implementation, show essentials\n\nBenefits: modularity, reusability, maintainability.',
'class Animal {\n    protected String name;\n    Animal(String name) { this.name = name; }\n    void speak() { System.out.println(name + " makes a sound"); }\n}\nclass Dog extends Animal {\n    Dog(String name) { super(name); }\n    @Override void speak() { System.out.println(name + " says Woof!"); }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Animal a = new Dog("Buddy"); // polymorphism\n        a.speak(); // Buddy says Woof!\n    }\n}'),

('what is encapsulation',
'Encapsulation bundles data (fields) and methods inside a class, and controls access through **access modifiers**:\n- `private` – only within the class\n- `protected` – class + subclasses + same package\n- `public` – everywhere\n- default – same package only\n\nUse getters/setters to expose fields safely.',
'public class BankAccount {\n    private double balance;      // hidden\n    private String owner;\n\n    public BankAccount(String owner, double initial) {\n        this.owner   = owner;\n        this.balance = initial;\n    }\n    public double getBalance()  { return balance; }\n    public String getOwner()    { return owner; }\n    public void deposit(double amount) {\n        if (amount > 0) balance += amount;\n        else System.out.println("Invalid amount");\n    }\n    public boolean withdraw(double amount) {\n        if (amount > 0 && amount <= balance) { balance -= amount; return true; }\n        return false;\n    }\n}'),

('what is inheritance',
'Inheritance allows a subclass to acquire fields and methods of a superclass using `extends`. Java supports **single inheritance** for classes but **multiple** for interfaces.\n\nTypes:\n- Single: A → B\n- Multilevel: A → B → C\n- Hierarchical: A → B, A → C\n\nUse `super` to call parent constructor/methods.',
'class Shape {\n    String color;\n    Shape(String color) { this.color = color; }\n    double area() { return 0; }\n    void display() { System.out.println("Color: "+color+", Area: "+area()); }\n}\nclass Circle extends Shape {\n    double radius;\n    Circle(String color, double r) { super(color); this.radius = r; }\n    @Override double area() { return Math.PI * radius * radius; }\n}\nclass Rectangle extends Shape {\n    double w, h;\n    Rectangle(String color, double w, double h) { super(color); this.w=w; this.h=h; }\n    @Override double area() { return w * h; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Shape[] shapes = { new Circle("Red",5), new Rectangle("Blue",4,6) };\n        for (Shape s : shapes) s.display();\n    }\n}'),

('what is polymorphism',
'Polymorphism = "many forms". Two types:\n\n**Compile-time (static) – Method Overloading:**\nSame method name, different parameter list in the same class.\n\n**Runtime (dynamic) – Method Overriding:**\nSubclass provides its own implementation of a parent method. Resolved at runtime via dynamic dispatch.',
'// Overloading (Compile-time)\nclass Calculator {\n    int add(int a, int b)          { return a + b; }\n    double add(double a, double b) { return a + b; }\n    int add(int a, int b, int c)   { return a + b + c; }\n}\n// Overriding (Runtime)\nclass Animal  { void sound() { System.out.println("..."); } }\nclass Cat extends Animal { @Override void sound() { System.out.println("Meow"); } }\nclass Cow extends Animal { @Override void sound() { System.out.println("Moo");  } }\npublic class Main {\n    public static void main(String[] args) {\n        Animal[] animals = { new Cat(), new Cow() };\n        for (Animal a : animals) a.sound(); // runtime polymorphism\n    }\n}'),

('what is abstraction',
'Abstraction hides internal details and exposes only necessary functionality. Achieved via:\n- **Abstract classes** – can have abstract + concrete methods; cannot be instantiated\n- **Interfaces** – all methods are public abstract by default (Java 8+ allows default/static)',
'// Abstract class example\nabstract class Vehicle {\n    String brand;\n    Vehicle(String brand) { this.brand = brand; }\n    abstract void start();          // must override\n    void stop() { System.out.println(brand + " stopped"); }\n}\nclass Car extends Vehicle {\n    Car(String brand) { super(brand); }\n    @Override void start() { System.out.println(brand + " car started"); }\n}\n// Interface example\ninterface Flyable {\n    void fly();\n    default void land() { System.out.println("Landing..."); }\n}\nclass Drone implements Flyable {\n    public void fly() { System.out.println("Drone flying"); }\n}'),

('what is interface',
'An interface is a contract defining method signatures that implementing classes must provide. From Java 8+:\n- `default` methods (with body)\n- `static` methods\n- `private` methods (Java 9+)\n\nA class can implement **multiple** interfaces, solving the multiple-inheritance problem.',
'interface Drawable {\n    void draw();\n    default void resize(int factor) { System.out.println("Resizing by " + factor); }\n}\ninterface Colorable {\n    void setColor(String color);\n}\nclass Square implements Drawable, Colorable {\n    private String color = "black";\n    public void draw()                { System.out.println(color + " square drawn"); }\n    public void setColor(String c)    { this.color = c; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Square sq = new Square();\n        sq.setColor("red");\n        sq.draw();\n        sq.resize(2);\n    }\n}'),

('what is constructor',
'A constructor initialises an object when it is created. Rules:\n- Same name as class\n- No return type\n- Called automatically with `new`\n\nTypes:\n- **Default** – no params, provided by compiler if none defined\n- **Parameterised** – accepts arguments\n- **Copy** – copies another object',
'class Student {\n    String name; int age; double gpa;\n\n    Student() { this("Unknown", 0, 0.0); }  // chains to parameterised\n\n    Student(String name, int age, double gpa) {\n        this.name = name; this.age = age; this.gpa = gpa;\n    }\n    // Copy constructor\n    Student(Student other) {\n        this(other.name, other.age, other.gpa);\n    }\n    @Override public String toString() {\n        return name + " | Age:" + age + " | GPA:" + gpa;\n    }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Student s1 = new Student("Alice", 20, 3.8);\n        Student s2 = new Student(s1);\n        System.out.println(s1);\n        System.out.println(s2);\n    }\n}'),

('what is static',
'`static` means the member belongs to the **class**, not to instances.\n- Static fields: shared across all objects\n- Static methods: called without creating object\n- Static blocks: run once when class loads\n- Static nested classes: can exist without outer instance',
'class MathHelper {\n    static final double PI = 3.14159;  // constant\n    static int callCount = 0;\n\n    static {\n        System.out.println("MathHelper class loaded");  // runs once\n    }\n    static double circleArea(double r) {\n        callCount++;\n        return PI * r * r;\n    }\n}\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(MathHelper.circleArea(5));\n        System.out.println(MathHelper.circleArea(3));\n        System.out.println("Called " + MathHelper.callCount + " times");\n    }\n}'),

('what is exception handling',
'Exception handling prevents crashes by managing runtime errors gracefully.\n\nHierarchy: Throwable → Error / Exception → RuntimeException\n\n- **try** – code that might throw\n- **catch** – handles specific exceptions\n- **finally** – always runs (cleanup)\n- **throw** – manually throw an exception\n- **throws** – declare checked exceptions in method signature',
'public class ExceptionDemo {\n    static int divide(int a, int b) {\n        if (b == 0) throw new ArithmeticException("Division by zero!");\n        return a / b;\n    }\n    public static void main(String[] args) {\n        try {\n            System.out.println(divide(10, 2));  // 5\n            System.out.println(divide(10, 0));  // throws\n        } catch (ArithmeticException e) {\n            System.out.println("Caught: " + e.getMessage());\n        } catch (Exception e) {\n            System.out.println("General error: " + e);\n        } finally {\n            System.out.println("Cleanup done");\n        }\n    }\n}'),

('what is multithreading',
'Multithreading allows concurrent execution of multiple threads in a program, improving performance on multi-core CPUs.\n\nWays to create threads:\n1. Extend `Thread`\n2. Implement `Runnable`\n3. Use `ExecutorService` (recommended for production)\n4. `Callable` + `Future` for return values',
'import java.util.concurrent.*;\npublic class ThreadDemo {\n    public static void main(String[] args) throws Exception {\n        // Runnable (no return)\n        Thread t1 = new Thread(() -> {\n            for (int i = 1; i <= 3; i++)\n                System.out.println("Thread-1: " + i);\n        });\n        // Callable (returns value)\n        ExecutorService es = Executors.newFixedThreadPool(2);\n        Future<Integer> future = es.submit(() -> {\n            Thread.sleep(100);\n            return 42;\n        });\n        t1.start();\n        t1.join();\n        System.out.println("Future result: " + future.get());\n        es.shutdown();\n    }\n}'),

('what is lambda',
'Lambda expressions (Java 8+) are anonymous functions implementing a functional interface. Syntax: `(params) -> expression`\n\nFunctional interfaces: `Runnable`, `Comparator`, `Predicate`, `Function`, `Consumer`, `Supplier`',
'import java.util.*;\nimport java.util.stream.*;\nimport java.util.function.*;\npublic class LambdaDemo {\n    public static void main(String[] args) {\n        // Sorting with lambda\n        List<String> names = Arrays.asList("Charlie","Alice","Bob","Diana");\n        names.sort((a, b) -> a.compareTo(b));\n        System.out.println(names);\n\n        // Predicate\n        Predicate<Integer> isEven = n -> n % 2 == 0;\n        System.out.println(isEven.test(4));  // true\n\n        // Stream pipeline\n        List<Integer> squares = IntStream.rangeClosed(1,5)\n            .filter(isEven::test)\n            .map(n -> n * n)\n            .boxed()\n            .collect(Collectors.toList());\n        System.out.println(squares);  // [4, 16]\n    }\n}'),

('what is collections',
'The Collections Framework provides ready-made data structures:\n\n| Interface | Common Impl | Ordered | Duplicates | Null |\n|-----------|-------------|---------|------------|------|\n| List      | ArrayList, LinkedList | Yes | Yes | Yes |\n| Set       | HashSet, TreeSet | No | No | One |\n| Map       | HashMap, TreeMap | No | Keys: No | One null key |\n| Queue     | LinkedList, PriorityQueue | FIFO | Yes | Yes |',
'import java.util.*;\npublic class CollectionsDemo {\n    public static void main(String[] args) {\n        // List\n        List<String> list = new ArrayList<>(Arrays.asList("A","B","C"));\n        list.add("D"); Collections.sort(list);\n\n        // Set\n        Set<Integer> set = new HashSet<>(Arrays.asList(1,2,2,3));\n        System.out.println(set);  // [1,2,3] — no duplicates\n\n        // Map\n        Map<String,Integer> map = new HashMap<>();\n        map.put("Alice",95); map.put("Bob",88);\n        map.forEach((k,v) -> System.out.println(k + ": " + v));\n\n        // Queue\n        Queue<String> q = new LinkedList<>();\n        q.offer("first"); q.offer("second");\n        System.out.println(q.poll());  // first\n    }\n}'),

('what is string',
'`String` in Java is immutable — every modification creates a new object. Stored in the **String Pool** for memory efficiency.\n\n- Use `StringBuilder` for mutable string building (thread-unsafe, fast)\n- Use `StringBuffer` for thread-safe mutable strings',
'public class StringDemo {\n    public static void main(String[] args) {\n        String s = "Hello, Java!";\n        System.out.println(s.length());          // 12\n        System.out.println(s.toUpperCase());     // HELLO, JAVA!\n        System.out.println(s.substring(7, 11));  // Java\n        System.out.println(s.replace("Java","World")); // Hello, World!\n        System.out.println(s.contains("Java")); // true\n        System.out.println(String.join("-","a","b","c")); // a-b-c\n\n        // StringBuilder — efficient concatenation\n        StringBuilder sb = new StringBuilder();\n        for (int i = 1; i <= 5; i++) sb.append(i).append(" ");\n        System.out.println(sb.toString().trim()); // 1 2 3 4 5\n    }\n}'),

('what is arraylist',
'`ArrayList` is a resizable array (List) that grows/shrinks automatically. O(1) for get/set, amortised O(1) for add, O(n) for insert/delete in middle.',
'import java.util.*;\npublic class ArrayListDemo {\n    public static void main(String[] args) {\n        ArrayList<String> langs = new ArrayList<>();\n        langs.add("Java"); langs.add("Python"); langs.add("C");\n        langs.add(1, "JavaScript");  // insert at index 1\n        langs.remove("C");\n        System.out.println(langs);       // [Java, JavaScript, Python]\n        System.out.println(langs.size()); // 3\n        System.out.println(langs.contains("Java")); // true\n        Collections.sort(langs);\n        System.out.println(langs);       // [Java, JavaScript, Python] alphabetically\n        // Iterate\n        langs.forEach(System.out::println);\n    }\n}'),

('what is hashmap',
'`HashMap` stores key-value pairs using a hash table. Average O(1) for get/put.\n- Does NOT maintain insertion order (use `LinkedHashMap` for order)\n- Allows one `null` key, multiple `null` values\n- Not thread-safe (use `ConcurrentHashMap` for threads)',
'import java.util.*;\npublic class HashMapDemo {\n    public static void main(String[] args) {\n        Map<String, Integer> scores = new HashMap<>();\n        scores.put("Alice", 90);\n        scores.put("Bob",   85);\n        scores.put("Carol", 92);\n        // Safe default get\n        int score = scores.getOrDefault("Dave", 0);\n        System.out.println("Dave: " + score);  // Dave: 0\n        // Update\n        scores.merge("Alice", 5, Integer::sum);  // Alice: 95\n        // Iterate entries\n        for (Map.Entry<String,Integer> e : scores.entrySet())\n            System.out.println(e.getKey() + " -> " + e.getValue());\n        // Check\n        System.out.println(scores.containsKey("Bob")); // true\n    }\n}'),

('what is recursion',
'Recursion solves a problem by having a function call itself on a smaller sub-problem. Every recursive function needs:\n1. **Base case** – stops recursion\n2. **Recursive case** – reduces toward base case',
'public class RecursionDemo {\n    // Factorial: n! = n * (n-1)!\n    static long factorial(int n) {\n        if (n <= 1) return 1;         // base case\n        return n * factorial(n - 1);  // recursive case\n    }\n    // Fibonacci\n    static int fib(int n) {\n        if (n <= 1) return n;\n        return fib(n-1) + fib(n-2);\n    }\n    // Tower of Hanoi\n    static void hanoi(int n, char from, char to, char via) {\n        if (n == 1) { System.out.println("Move disk 1: "+from+" → "+to); return; }\n        hanoi(n-1, from, via, to);\n        System.out.println("Move disk " + n + ": " + from + " → " + to);\n        hanoi(n-1, via, to, from);\n    }\n    public static void main(String[] args) {\n        System.out.println(factorial(6));  // 720\n        System.out.println(fib(8));        // 21\n        hanoi(3, \'A\', \'C\', \'B\');\n    }\n}'),

('what is bubble sort',
'Bubble Sort repeatedly compares adjacent elements and swaps them if out of order. After each pass, the largest unsorted element "bubbles up" to its correct position.\n\nTime: O(n²) worst/average, O(n) best (with optimisation)\nSpace: O(1)',
'public class BubbleSort {\n    static void sort(int[] arr) {\n        int n = arr.length;\n        for (int i = 0; i < n - 1; i++) {\n            boolean swapped = false;\n            for (int j = 0; j < n - i - 1; j++) {\n                if (arr[j] > arr[j+1]) {\n                    int tmp = arr[j]; arr[j] = arr[j+1]; arr[j+1] = tmp;\n                    swapped = true;\n                }\n            }\n            if (!swapped) break;  // already sorted\n        }\n    }\n    public static void main(String[] args) {\n        int[] a = {64, 34, 25, 12, 22, 11, 90};\n        sort(a);\n        System.out.println(java.util.Arrays.toString(a));\n        // [11, 12, 22, 25, 34, 64, 90]\n    }\n}'),

('what is binary search',
'Binary Search finds an element in a **sorted** array by halving the search range each step.\n\nTime: O(log n) — very fast\nSpace: O(1) iterative, O(log n) recursive\n\nRequirement: array must be sorted first.',
'public class BinarySearch {\n    static int binarySearch(int[] arr, int target) {\n        int lo = 0, hi = arr.length - 1;\n        while (lo <= hi) {\n            int mid = lo + (hi - lo) / 2;  // avoids overflow\n            if      (arr[mid] == target) return mid;\n            else if (arr[mid] < target)  lo = mid + 1;\n            else                         hi = mid - 1;\n        }\n        return -1;  // not found\n    }\n    public static void main(String[] args) {\n        int[] arr = {2, 5, 8, 12, 16, 23, 38, 56, 72, 91};\n        System.out.println(binarySearch(arr, 23)); // 5\n        System.out.println(binarySearch(arr, 99)); // -1\n    }\n}'),

('what is spring boot',
'Spring Boot is an opinionated Spring framework that auto-configures your application, eliminating boilerplate XML and configuration.\n\nKey features:\n- Embedded Tomcat/Jetty (no WAR deployment)\n- Auto-configuration via `@SpringBootApplication`\n- Starter POMs for dependency bundles\n- Actuator for production monitoring\n- DevTools for hot-reload',
'// Application entry point\n@SpringBootApplication\npublic class Application {\n    public static void main(String[] args) {\n        SpringApplication.run(Application.class, args);\n    }\n}\n// REST Controller\n@RestController\n@RequestMapping("/api")\npublic class HelloController {\n    @GetMapping("/hello")\n    public ResponseEntity<String> hello() {\n        return ResponseEntity.ok("Hello, Spring Boot!");\n    }\n    @PostMapping("/echo")\n    public ResponseEntity<Map<String,String>> echo(@RequestBody Map<String,String> body) {\n        return ResponseEntity.ok(Map.of("echo", body.get("message")));\n    }\n}'),

('what is jwt',
'JWT (JSON Web Token) is a compact, self-contained token for securely transmitting information.\n\nFormat: `Header.Payload.Signature` (Base64-encoded)\n\nFlow:\n1. User logs in → server generates JWT\n2. Client stores JWT (localStorage or cookie)\n3. Each request sends JWT in `Authorization: Bearer <token>`\n4. Server validates signature — no DB lookup needed',
'// Generate JWT (jjwt library)\nString token = Jwts.builder()\n    .setSubject(user.getEmail())\n    .setIssuedAt(new Date())\n    .setExpiration(new Date(System.currentTimeMillis() + 86400000)) // 1 day\n    .signWith(SignatureAlgorithm.HS256, secretKey)\n    .compact();\n\n// Validate JWT\nClaims claims = Jwts.parser()\n    .setSigningKey(secretKey)\n    .parseClaimsJws(token)\n    .getBody();\nString email = claims.getSubject();'),

-- ════════════════════════════════════
--  PYTHON — CORE CONCEPTS
-- ════════════════════════════════════
('what is python',
'Python is a high-level, dynamically typed, interpreted language known for its clean, readable syntax. Key features:\n- **Dynamic typing** – no type declarations\n- **Interpreted** – runs line-by-line\n- **GIL** – only one thread executes Python at a time (use multiprocessing for parallelism)\n- **Duck typing** – if it walks like a duck...\n- Huge ecosystem: NumPy, Pandas, Django, Flask, TensorFlow',
'# Hello World\nprint("Hello, Python!")\n\n# Dynamic typing\nx = 10\nx = "now a string"  # valid\nprint(type(x))      # <class str>\n\n# f-strings (Python 3.6+)\nname, age = "Alice", 25\nprint(f"{name} is {age} years old")\n\n# List comprehension\nsquares = [x**2 for x in range(1, 6)]\nprint(squares)  # [1, 4, 9, 16, 25]'),

('what is python list',
'A Python list is an ordered, mutable, heterogeneous collection. Lists support slicing, comprehensions, and built-in methods.',
'# List creation\nnums = [3, 1, 4, 1, 5, 9, 2, 6]\nprint(nums[0])     # 3\nprint(nums[-1])    # 6\nprint(nums[1:4])   # [1, 4, 1]\n\n# Methods\nnums.append(7)\nnums.insert(0, 0)\nnums.remove(1)     # removes first 1\nprint(sorted(nums))\n\n# List comprehension with condition\nevens = [x for x in nums if x % 2 == 0]\nprint(evens)\n\n# 2D list\nmatrix = [[1,2,3],[4,5,6],[7,8,9]]\nprint(matrix[1][2])  # 6'),

('what is python dictionary',
'A Python dict is a mutable key-value store (like Java HashMap). Keys must be hashable. Ordered since Python 3.7+.',
'# Create and access\nperson = {"name": "Alice", "age": 25, "city": "Mumbai"}\nprint(person["name"])             # Alice\nprint(person.get("salary", 0))    # 0 (safe default)\n\n# Modify\nperson["age"] = 26\nperson.update({"email": "alice@example.com"})\n\n# Iterate\nfor key, value in person.items():\n    print(f"{key}: {value}")\n\n# Dictionary comprehension\nsquares = {x: x**2 for x in range(1, 6)}\nprint(squares)  # {1: 1, 2: 4, 3: 9, 4: 16, 5: 25}\n\n# Merge dicts (Python 3.9+)\nd1, d2 = {"a": 1}, {"b": 2}\nmerged = d1 | d2'),

('what is python function',
'Functions in Python are defined with `def` and are first-class objects (can be passed, returned, stored).',
'# Basic function\ndef greet(name, greeting="Hello"):\n    return f"{greeting}, {name}!"\n\nprint(greet("Bob"))           # Hello, Bob!\nprint(greet("Alice","Hi"))   # Hi, Alice!\n\n# *args and **kwargs\ndef summarise(*args, **kwargs):\n    print("Positional:", args)\n    print("Keyword:  ", kwargs)\n\nsummarise(1, 2, 3, name="Alice", age=25)\n\n# Lambda\ndouble = lambda x: x * 2\nprint(double(7))  # 14\n\n# Higher-order functions\nnums = [1, 2, 3, 4, 5]\nprint(list(map(lambda x: x**2, nums)))       # [1, 4, 9, 16, 25]\nprint(list(filter(lambda x: x>2, nums)))     # [3, 4, 5]'),

('what is python class',
'Python classes support OOP with `__init__`, inheritance, `super()`, and magic/dunder methods.',
'class Animal:\n    species_count = 0  # class variable\n\n    def __init__(self, name, sound):\n        self.name  = name\n        self.sound = sound\n        Animal.species_count += 1\n\n    def speak(self):\n        return f"{self.name} says {self.sound}"\n\n    def __str__(self):\n        return f"Animal({self.name})"\n\n    def __repr__(self):\n        return f"Animal(name={self.name!r}, sound={self.sound!r})"\n\nclass Dog(Animal):\n    def __init__(self, name):\n        super().__init__(name, "Woof")\n    def fetch(self, item):\n        return f"{self.name} fetches the {item}!"\n\ndog = Dog("Rex")\nprint(dog.speak())       # Rex says Woof\nprint(dog.fetch("ball")) # Rex fetches the ball!\nprint(Animal.species_count)  # 1'),

('what is python decorator',
'Decorators wrap a function to add behaviour without modifying its source code. Syntax: `@decorator`',
'import time\nimport functools\n\n# Timing decorator\ndef timer(func):\n    @functools.wraps(func)\n    def wrapper(*args, **kwargs):\n        start = time.perf_counter()\n        result = func(*args, **kwargs)\n        end   = time.perf_counter()\n        print(f"{func.__name__} took {end-start:.4f}s")\n        return result\n    return wrapper\n\n@timer\ndef slow_sum(n):\n    return sum(range(n))\n\nprint(slow_sum(1_000_000))\n\n# Class decorator\ndef singleton(cls):\n    instances = {}\n    def get(*args, **kwargs):\n        if cls not in instances:\n            instances[cls] = cls(*args, **kwargs)\n        return instances[cls]\n    return get\n\n@singleton\nclass Database:\n    def __init__(self): print("DB connected")'),

('what is python exception',
'Python uses try/except/else/finally for exception handling. You can define custom exceptions by subclassing `Exception`.',
'# Basic exception handling\ntry:\n    result = 10 / 0\nexcept ZeroDivisionError as e:\n    print(f"Error: {e}")\nexcept (TypeError, ValueError) as e:\n    print(f"Type/Value error: {e}")\nelse:\n    print("No error:", result)  # runs if no exception\nfinally:\n    print("Always runs")\n\n# Custom exception\nclass InsufficientFundsError(Exception):\n    def __init__(self, amount, balance):\n        super().__init__(f"Cannot withdraw {amount}. Balance: {balance}")\n        self.amount  = amount\n        self.balance = balance\n\ndef withdraw(balance, amount):\n    if amount > balance:\n        raise InsufficientFundsError(amount, balance)\n    return balance - amount\n\ntry:\n    withdraw(100, 200)\nexcept InsufficientFundsError as e:\n    print(e)'),

('what is python file handling',
'Python uses `open()` to read/write files. Always use `with` (context manager) to ensure the file is closed.',
'# Writing\nwith open("data.txt", "w") as f:\n    f.write("Line 1\n")\n    f.writelines(["Line 2\n", "Line 3\n"])\n\n# Reading all\nwith open("data.txt", "r") as f:\n    content = f.read()\n    print(content)\n\n# Reading line by line\nwith open("data.txt") as f:\n    for line in f:\n        print(line.strip())\n\n# Appending\nwith open("data.txt", "a") as f:\n    f.write("Line 4\n")\n\n# JSON files\nimport json\ndata = {"name": "Alice", "scores": [90, 85, 92]}\nwith open("data.json", "w") as f:\n    json.dump(data, f, indent=2)\n\nwith open("data.json") as f:\n    loaded = json.load(f)\n    print(loaded["name"])  # Alice'),

-- ════════════════════════════════════
--  C LANGUAGE — CORE CONCEPTS
-- ════════════════════════════════════
('what is c language',
'C is a low-level, statically typed, compiled language that provides direct memory access and is used for system programming, embedded systems, and OS development.\n\nKey features:\n- **Procedural** – structured with functions\n- **Manual memory management** – malloc/free\n- **Pointers** – direct memory addresses\n- **Fast** – compiles to native machine code\n- **Portable** – runs on almost any hardware',
'#include <stdio.h>\n#include <string.h>\n\nint main() {\n    printf("Hello, C!\\n");\n\n    // Variables\n    int    age   = 21;\n    float  gpa   = 3.8f;\n    char   grade = \'A\';\n    char   name[] = "Alice";\n\n    printf("Name: %s, Age: %d, GPA: %.1f, Grade: %c\\n",\n            name, age, gpa, grade);\n\n    // sizeof\n    printf("int=%zu bytes, float=%zu bytes\\n",\n            sizeof(int), sizeof(float));\n    return 0;\n}'),

('what is pointer in c',
'A pointer stores the memory address of a variable. Pointers enable direct memory manipulation, dynamic allocation, and efficient array/string handling.',
'#include <stdio.h>\n\nint main() {\n    int x = 42;\n    int *ptr = &x;    // ptr holds address of x\n\n    printf("Value of x:   %d\\n", x);    // 42\n    printf("Address of x: %p\\n", &x);   // memory address\n    printf("Value via ptr:%d\\n", *ptr); // 42 (dereference)\n\n    *ptr = 100;  // modify x through pointer\n    printf("x is now: %d\\n", x);  // 100\n\n    // Pointer arithmetic\n    int arr[] = {10, 20, 30, 40};\n    int *p = arr;\n    for (int i = 0; i < 4; i++)\n        printf("%d ", *(p + i));  // 10 20 30 40\n    printf("\\n");\n    return 0;\n}'),

('what is memory management in c',
'C manages memory manually on the **heap** using stdlib functions.\n- `malloc(size)` – allocate bytes, uninitialised\n- `calloc(n, size)` – allocate + zero-initialise\n- `realloc(ptr, size)` – resize allocation\n- `free(ptr)` – release memory\n\nAlways `free()` what you `malloc()` to prevent memory leaks.',
'#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Dynamic array\n    int n = 5;\n    int *arr = (int*)malloc(n * sizeof(int));\n    if (!arr) { fprintf(stderr, "malloc failed\\n"); return 1; }\n\n    for (int i = 0; i < n; i++) arr[i] = (i+1) * 10;\n    for (int i = 0; i < n; i++) printf("%d ", arr[i]);\n    printf("\\n");\n\n    // Grow array\n    arr = (int*)realloc(arr, (n+3) * sizeof(int));\n    arr[5]=60; arr[6]=70; arr[7]=80;\n\n    // Free!\n    free(arr);\n    arr = NULL;  // avoid dangling pointer\n    return 0;\n}'),

('what is struct in c',
'A `struct` groups related variables of different types under one name — similar to a class without methods.',
'#include <stdio.h>\n#include <string.h>\n\ntypedef struct {\n    char  name[50];\n    int   age;\n    float gpa;\n} Student;\n\nvoid printStudent(const Student *s) {\n    printf("Name: %s | Age: %d | GPA: %.2f\\n",\n            s->name, s->age, s->gpa);\n}\n\nStudent createStudent(const char *name, int age, float gpa) {\n    Student s;\n    strncpy(s.name, name, 49);\n    s.age = age; s.gpa = gpa;\n    return s;\n}\n\nint main() {\n    Student s1 = createStudent("Alice", 20, 3.9f);\n    Student s2 = {"Bob", 22, 3.5f};\n    printStudent(&s1);\n    printStudent(&s2);\n\n    // Array of structs\n    Student class[] = { s1, s2 };\n    for (int i=0; i<2; i++) printStudent(&class[i]);\n    return 0;\n}'),

('what is array in c',
'C arrays are fixed-size, contiguous memory blocks. Array name = pointer to first element. No bounds checking — programmer''s responsibility.',
'#include <stdio.h>\n\n#define MAX 10\n\nvoid bubbleSort(int arr[], int n) {\n    for (int i=0; i<n-1; i++)\n        for (int j=0; j<n-i-1; j++)\n            if (arr[j] > arr[j+1]) {\n                int t=arr[j]; arr[j]=arr[j+1]; arr[j+1]=t;\n            }\n}\n\nint main() {\n    int nums[] = {5, 3, 8, 1, 9, 2, 7, 4, 6, 0};\n    int n = sizeof(nums) / sizeof(nums[0]);\n\n    bubbleSort(nums, n);\n    for (int i=0; i<n; i++) printf("%d ", nums[i]);\n    printf("\\n");\n\n    // 2D array\n    int matrix[3][3] = {{1,2,3},{4,5,6},{7,8,9}};\n    for (int i=0; i<3; i++) {\n        for (int j=0; j<3; j++) printf("%d ", matrix[i][j]);\n        printf("\\n");\n    }\n    return 0;\n}'),

('what is function in c',
'C functions break a program into reusable blocks. Functions must be declared before use (via prototype or definition).',
'#include <stdio.h>\n\n// Prototype\nlong factorial(int n);\nint  isPrime(int n);\n\nlong factorial(int n) {\n    if (n <= 1) return 1;\n    return n * factorial(n - 1);\n}\n\nint isPrime(int n) {\n    if (n < 2) return 0;\n    for (int i = 2; i * i <= n; i++)\n        if (n % i == 0) return 0;\n    return 1;\n}\n\n// Function pointer\nvoid applyToRange(int lo, int hi, int (*check)(int)) {\n    for (int i=lo; i<=hi; i++)\n        if (check(i)) printf("%d ", i);\n    printf("\\n");\n}\n\nint main() {\n    printf("6! = %ld\\n", factorial(6));  // 720\n    printf("Primes 1-20: ");\n    applyToRange(1, 20, isPrime);\n    return 0;\n}'),

('what is linked list in c',
'A linked list is a dynamic data structure where each node contains data and a pointer to the next node. Unlike arrays, it can grow/shrink at runtime.',
'#include <stdio.h>\n#include <stdlib.h>\n\ntypedef struct Node {\n    int        data;\n    struct Node *next;\n} Node;\n\nNode* newNode(int data) {\n    Node *n = (Node*)malloc(sizeof(Node));\n    n->data = data; n->next = NULL;\n    return n;\n}\n\nvoid append(Node **head, int data) {\n    Node *node = newNode(data);\n    if (!*head) { *head = node; return; }\n    Node *cur = *head;\n    while (cur->next) cur = cur->next;\n    cur->next = node;\n}\n\nvoid printList(Node *head) {\n    while (head) { printf("%d -> ", head->data); head = head->next; }\n    printf("NULL\\n");\n}\n\nvoid freeList(Node *head) {\n    while (head) { Node *tmp = head; head = head->next; free(tmp); }\n}\n\nint main() {\n    Node *head = NULL;\n    for (int i=1; i<=5; i++) append(&head, i*10);\n    printList(head);  // 10 -> 20 -> 30 -> 40 -> 50 -> NULL\n    freeList(head);\n    return 0;\n}');

-- ============================================================
--  Verify counts
-- ============================================================
SELECT CONCAT('java_knowledge rows: ', COUNT(*))  FROM java_knowledge;
SELECT CONCAT('daily_activity table: ready')       AS heatmap_table;
SELECT CONCAT('user_language_progress: ready')     AS progress_table;
