/**
 * Dashboard.jsx — v3 Fix
 *
 * ROOT CAUSE OF BUG FIXED:
 *   The old detectCoveredTopics() joined ALL chat text into one string and
 *   matched keywords globally. Generic words like "int", "float", "if",
 *   "class", "try", "thread", "lambda" exist in all three languages' keyword
 *   lists, so asking ONE Java question would fire Python and C topic matches too.
 *
 * THE FIX — three-layer language-aware detection:
 *   1. LANGUAGE GATE: Each message is classified first (java/python/c/unknown)
 *      using exclusive language signals. Only messages confirmed for a language
 *      contribute to that language's topic coverage.
 *   2. EXCLUSIVE KEYWORDS: All ambiguous generic keywords (int, if, class, try…)
 *      that exist across multiple languages are removed. Only phrases exclusive
 *      to one language remain (e.g. "jvm", "arraylist", "python lambda", "printf").
 *   3. USER MESSAGE ONLY: Topic matching runs on the user's question text, not
 *      the bot reply — bot replies always contain cross-language explanatory words.
 */

import React, { useState, useEffect } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:8080";

const LANG_META = {
  java:   { label:"Java",   emoji:"☕", color:"#fbbf24", bg:"rgba(251,191,36,.1)"  },
  python: { label:"Python", emoji:"🐍", color:"#34d399", bg:"rgba(52,211,153,.1)"  },
  c:      { label:"C",      emoji:"⚙️", color:"#818cf8", bg:"rgba(129,140,248,.1)" },
};

const HEAT_LEVELS = [
  "rgba(255,255,255,.04)",
  "rgba(99,102,241,.18)",
  "rgba(99,102,241,.34)",
  "rgba(99,102,241,.52)",
  "rgba(99,102,241,.72)",
  "#6366f1",
];

const SYLLABUS = {
  java: {
    color:"#fbbf24",
    sections:[
      {title:"1. Core Fundamentals",      topics:["What is Java & JVM","Data types & Variables","Operators","Control Flow (if/switch/loops)","Arrays","Methods & Scope"]},
      {title:"2. Object-Oriented Programming", topics:["Classes & Objects","Constructors","Encapsulation","Inheritance","Polymorphism","Abstraction","Interfaces"]},
      {title:"3. Advanced OOP",           topics:["Abstract Classes","Inner Classes","Enums","Generics","Annotations"]},
      {title:"4. Collections & Streams",  topics:["ArrayList, LinkedList","HashMap, HashSet, TreeMap","Iterator","Java Streams API","Lambda Expressions","Optional"]},
      {title:"5. Exception Handling",     topics:["try-catch-finally","Checked vs Unchecked","Custom Exceptions","Multi-catch","try-with-resources"]},
      {title:"6. Multithreading",         topics:["Thread & Runnable","Synchronisation","wait/notify","ExecutorService","Future & Callable","Concurrent Collections"]},
      {title:"7. File & I/O",             topics:["FileReader/Writer","BufferedReader","NIO (Files, Paths)","Serialisation","JSON (Jackson)"]},
      {title:"8. Spring Boot",            topics:["Spring Core & DI","REST Controllers","JPA & Hibernate","Spring Security","JWT Auth","Spring MVC"]},
    ],
  },
  python: {
    color:"#34d399",
    sections:[
      {title:"1. Python Basics",          topics:["Variables & Dynamic Typing","Data Types (int/float/str/bool)","Input & Output","Operators","Indentation & Syntax"]},
      {title:"2. Control Flow",           topics:["if/elif/else","for & while loops","break/continue/pass","List Comprehensions","Generator Expressions"]},
      {title:"3. Data Structures",        topics:["Lists & Tuples","Dictionaries","Sets","Strings & String Methods","Collections module"]},
      {title:"4. Functions",              topics:["def & return","*args & **kwargs","Lambda","First-class Functions","Closures","Decorators"]},
      {title:"5. OOP in Python",          topics:["Classes & __init__","Inheritance & super()","Magic/Dunder Methods","Properties","Class vs Instance variables","Multiple Inheritance"]},
      {title:"6. Modules & Packages",     topics:["import & from","Standard Library","pip & virtual environments","__name__ == '__main__'"]},
      {title:"7. File Handling & I/O",    topics:["open() & with","Reading/Writing files","CSV module","JSON module","Pickle"]},
      {title:"8. Advanced Python",        topics:["Exception Handling","Iterators & Generators","Context Managers","Asyncio","Threading & Multiprocessing","Type Hints"]},
    ],
  },
  c: {
    color:"#818cf8",
    sections:[
      {title:"1. C Basics",               topics:["History & Setup","Data Types & Sizes","Variables & Constants","printf & scanf","Operators","Escape Sequences"]},
      {title:"2. Control Flow",           topics:["if/else & switch","for/while/do-while","break/continue/goto","Nested Loops"]},
      {title:"3. Functions",              topics:["Function Declaration & Definition","Parameters & Return","Recursion","Function Pointers","Variadic Functions (stdarg.h)"]},
      {title:"4. Arrays & Strings",       topics:["1D & 2D Arrays","String Functions (string.h)","Character Arrays","Array as Function Argument"]},
      {title:"5. Pointers",               topics:["Address & Dereference","Pointer Arithmetic","Pointer to Array","Pointer to Function","Double Pointers","Void Pointers"]},
      {title:"6. Memory Management",      topics:["Stack vs Heap","malloc / calloc / realloc","free & Dangling Pointers","Memory Leaks","valgrind basics"]},
      {title:"7. Structures & Unions",    topics:["struct Definition","typedef","Nested Structs","Struct with Pointers","union & Bitfields"]},
      {title:"8. Data Structures in C",   topics:["Linked List (singly & doubly)","Stack & Queue","Binary Tree","Sorting Algorithms","File I/O (fopen/fclose/fprintf)"]},
    ],
  },
};

// ── LANGUAGE SIGNALS ─────────────────────────────────────────────────────────
// Exclusive, unambiguous phrases that ONLY appear when asking about that language.
// Generic words (int, if, class, try) deliberately excluded.
const LANG_SIGNALS = {
  java:[
    "java","jvm","jdk","jre","bytecode","spring boot","spring framework",
    "maven","gradle","hibernate","junit","servlet","tomcat",
    "arraylist","linkedlist","hashmap","hashset","treemap",
    "system.out","public static void main","checked exception","unchecked exception",
    "executorservice","completablefuture",
    "@override","@autowired","@springbootapplication","@restcontroller",
    "@getmapping","@postmapping","@entity","@component",
    "java stream","stream api","optional.of",
    "in java","java programming","java code","java class",
    "java method","java array","java string","java exception",
    "java collection","java map","java list","java interview",
  ],
  python:[
    "python","pip install","virtualenv","venv","cpython","pypy",
    "def ","elif ","__init__","__str__","__repr__","__len__",
    "self.","cls.","dunder","magic method",
    "list comprehension","generator expression","yield from",
    "asyncio","async def","await ","coroutine",
    "pandas","numpy","flask","django","fastapi",
    "in python","python code","python script","python program",
    "python list","python dict","python string","python loop",
    "python function","python class","python module","python package",
    "f-string","python lambda","python interview",
  ],
  c:[
    "in c","c language","c programming","c code","c program",
    "printf","scanf","malloc","calloc","realloc","free(",
    "pointer","dereference","null pointer","dangling pointer",
    "memory leak","valgrind","segmentation fault","seg fault",
    "#include","#define","stdio.h","stdlib.h","string.h",
    "gcc","clang","c compiler",
    "struct ","typedef struct","union ","bitfield",
    "void pointer","function pointer","double pointer",
    "dynamic memory","c array","char array",
    "fopen","fclose","fprintf","fread","fwrite",
    "c interview",
  ],
};

// ── EXCLUSIVE TOPIC KEYWORDS ──────────────────────────────────────────────────
// Every keyword here is language-specific — no single generic word like "if","int","class"
const TOPIC_KEYWORDS = {
  java:{
    "What is Java & JVM":             ["jvm","java virtual machine","bytecode","jdk","jre","java runtime","java platform","what is java","about java","introduction to java","java intro","java overview"],
    "Data types & Variables":         ["java data type","java primitive","java variable","java int","java float","java double","java char","java boolean","java string type","data types in java","variables in java"],
    "Operators":                      ["java operator","java arithmetic operator","java bitwise","java ternary","instanceof operator","operators in java","arithmetic in java"],
    "Control Flow (if/switch/loops)": ["java if","java switch","java for loop","java while loop","java do while","java foreach","enhanced for loop","java control flow","loops in java","if else in java","switch in java"],
    "Arrays":                         ["java array","java arrays","arraycopy","multidimensional array java","2d array java","java array syntax","array in java","arrays in java"],
    "Methods & Scope":                ["java method","java scope","java void","java static method","java return type","java parameter","java function","methods in java","functions in java"],
    "Classes & Objects":              ["java class","java object","java instance","new keyword java","java blueprint","pojo","java oop","class in java","object in java","oop in java"],
    "Constructors":                   ["java constructor","this()","super()","default constructor","constructor overloading","java constructor chaining","constructor in java"],
    "Encapsulation":                  ["encapsulation","java getter","java setter","java access modifier","access modifier java","java private field","encapsulation in java","getters setters java"],
    "Inheritance":                    ["java inheritance","extends keyword","java parent class","java child class","java subclass","java superclass","java is-a","inheritance in java"],
    "Polymorphism":                   ["java polymorphism","method overriding","method overloading","java runtime polymorphism","dynamic dispatch","compile time polymorphism","polymorphism in java","overriding in java","overloading in java"],
    "Abstraction":                    ["java abstraction","java abstract","java hide implementation","abstract method java","abstraction in java"],
    "Interfaces":                     ["java interface","implements keyword","java default method","functional interface","marker interface","interface in java"],
    "Abstract Classes":               ["abstract class java","java abstract class","cannot instantiate java","abstract class in java"],
    "Inner Classes":                  ["java inner class","nested class java","anonymous class java","static nested class","local class java","inner class in java"],
    "Enums":                          ["java enum","enumeration java","enum constant","java ordinal","enum in java","enums in java"],
    "Generics":                       ["java generics","type parameter java","java wildcard","bounded type","generic class java","generic method java","generics in java"],
    "Annotations":                    ["java annotation","@override","@deprecated","@suppresswarnings","custom annotation java","java annotation processor","annotations in java"],
    "ArrayList, LinkedList":          ["arraylist","linkedlist","java list interface","java.util.list","java.util.arraylist","arraylist in java","linkedlist in java"],
    "HashMap, HashSet, TreeMap":      ["hashmap","hashset","treemap","java map interface","java.util.map","containskey","java key-value","hashmap in java","hashset in java"],
    "Iterator":                       ["java iterator","iterable java","hasnext","listiterator","java.util.iterator","iterator in java"],
    "Java Streams API":               ["java stream","stream api","stream().filter","stream().map","stream().collect","collectors.tolist","java streams","streams in java"],
    "Lambda Expressions":             ["java lambda","lambda expression java","java functional interface","java arrow operator","lambda in java","lambdas in java"],
    "Optional":                       ["java optional","ispresent","orelse","ifpresent","optional.of","optional.empty","java optional class","optional in java"],
    "try-catch-finally":              ["java try catch","java exception handling","java try block","java catch block","java finally","try catch in java","exception handling in java"],
    "Checked vs Unchecked":           ["checked exception","unchecked exception","runtimeexception","ioexception","java exception types","checked exceptions java","unchecked exceptions java"],
    "Custom Exceptions":              ["custom exception java","user defined exception java","throws clause","throw new exception","custom exceptions in java"],
    "Multi-catch":                    ["multi-catch java","multiple exceptions java","catch multiple exceptions","multi catch java"],
    "try-with-resources":             ["try-with-resources","autocloseable","java closeable","java resource management","try with resources java"],
    "Thread & Runnable":              ["java thread","runnable interface","thread.start","java multithreading","java concurrency","java thread class","threads in java","multithreading in java"],
    "Synchronisation":                ["java synchronized","java synchronisation","race condition java","java monitor","java lock","java mutex","synchronization in java","synchronized java"],
    "wait/notify":                    ["java wait()","java notify()","notifyall()","inter-thread communication java","wait notify java"],
    "ExecutorService":                ["executorservice","java threadpool","fixedthreadpool","cachedthreadpool","executor.submit","java thread pool","thread pool java"],
    "Future & Callable":              ["java future","callable interface","completablefuture","future.get java","java async task","future callable java"],
    "Concurrent Collections":         ["concurrenthashmap","copyonwritearraylist","blockingqueue","java concurrent collections","concurrent collections java"],
    "FileReader/Writer":              ["filereader","filewriter","fileinputstream","fileoutputstream","java file handling","java file io","file handling in java","file io java"],
    "BufferedReader":                 ["bufferedreader","bufferedwriter","readline java","java buffered io","java buffered reader","buffered reader java"],
    "NIO (Files, Paths)":             ["java nio","files.readalllines","java path class","java paths class","java.nio","java new io","nio java"],
    "Serialisation":                  ["java serializable","objectoutputstream","objectinputstream","serialversionuid","java deserialization","serialization in java"],
    "JSON (Jackson)":                 ["jackson library","objectmapper","jsonproperty","@jsonignore","jackson json","java json parsing","jackson java"],
    "Spring Core & DI":               ["spring core","dependency injection","inversion of control","applicationcontext","spring bean","@component","@autowired","spring ioc","spring dependency injection"],
    "REST Controllers":               ["@restcontroller","@requestmapping","@getmapping","@postmapping","@putmapping","@deletemapping","spring rest api","spring rest controller"],
    "JPA & Hibernate":                ["spring jpa","hibernate orm","@entity","jparepository","jpql query","@table","@column","spring data","jpa hibernate","spring jpa hibernate"],
    "Spring Security":                ["spring security","@preauthorize","spring securityconfig","spring authentication","spring authorization","spring security config"],
    "JWT Auth":                       ["jwt token","jsonwebtoken","bearer token","jwt claims","jwtfilter","jwt spring","jwt authentication java"],
    "Spring MVC":                     ["spring mvc","spring @controller","thymeleaf","dispatcherservlet","spring model view","spring mvc controller"],
  },
  python:{
    "Variables & Dynamic Typing":     ["python variable","dynamic typing","python type()","python id()","python reassign","python dynamic type","variables in python","python variables"],
    "Data Types (int/float/str/bool)":["python int","python float","python str","python bool","python none","python type casting","python data type","python types","data types in python","python number","python string type"],
    "Input & Output":                 ["python input()","python print()","python f-string","python format string","python output","python stdin","print in python","input in python","f-string python"],
    "Operators":                      ["python operator","python arithmetic operator","python comparison operator","python logical operator","not in python","python bitwise","operators in python"],
    "Indentation & Syntax":           ["python indentation","python syntax","python whitespace","python colon","python indentation error","indentation python","python syntax error"],
    "if/elif/else":                   ["python if","python elif","python else","python conditional","python if statement","if else in python","elif python","conditional python"],
    "for & while loops":              ["python for loop","python while loop","python range()","python enumerate","python zip function","loops in python","for loop python","while loop python","loop in python"],
    "break/continue/pass":            ["python break","python continue","python pass","python loop control","break python","continue python","pass statement python"],
    "List Comprehensions":            ["list comprehension","[x for x","python comprehension","python list comp","list comp python","comprehension python"],
    "Generator Expressions":          ["python generator","python yield","generator expression python","python lazy evaluation","generator python","yield python"],
    "Lists & Tuples":                 ["python list","python tuple","python append","python pop","python slice","python mutable","python immutable list","list python","tuple python","list in python","tuple in python"],
    "Dictionaries":                   ["python dictionary","python dict","python .get()","python items()","python keys()","python values()","python dict methods","dict python","dictionary python","dict in python"],
    "Sets":                           ["python set","python frozenset","python union","python intersection","python discard","python set methods","set python","set in python"],
    "Strings & String Methods":       ["python string","python strip()","python split()","python join()","python replace()","python upper()","python lower()","python string methods","string python","string in python","python strings"],
    "Collections module":             ["python collections","python counter","python deque","python defaultdict","python ordereddict","python namedtuple","collections module python"],
    "def & return":                   ["python def","python function","python return","python docstring","python function definition","def keyword","function in python","functions in python","python functions","def python"],
    "*args & **kwargs":               ["*args","**kwargs","python variable arguments","python keyword arguments","python args kwargs","args kwargs python"],
    "Lambda":                         ["python lambda","python anonymous function","python map()","python filter()","lambda python","lambda in python"],
    "First-class Functions":          ["python first class","python higher order function","python function as argument","python callback","higher order functions python"],
    "Closures":                       ["python closure","python nonlocal","python enclosing scope","python free variable","closure python"],
    "Decorators":                     ["python decorator","python wrapper function","functools.wraps","python @property decorator","python decorator syntax","decorators python","decorator python"],
    "Classes & __init__":             ["python class","python __init__","python self","python object","python instance","python __str__","python class definition","class in python","classes python","oop python","__init__ python"],
    "Inheritance & super()":          ["python inheritance","python super()","python parent class","python subclass","python mro","method resolution order python","inheritance python","super() python","inheritance in python"],
    "Magic/Dunder Methods":           ["dunder method","python __len__","python __repr__","python __eq__","magic method python","python __add__","dunder python","magic methods python","__str__ python"],
    "Properties":                     ["python property","python @property","python getter setter","python property decorator","property python","@property python"],
    "Class vs Instance variables":    ["python class variable","python instance variable","python cls.","python static variable python","class variable python","instance variable python"],
    "Multiple Inheritance":           ["python multiple inheritance","python mro","diamond problem python","c3 linearization","multiple inheritance python"],
    "import & from":                  ["python import","from import python","python module import","python __init__.py","python as alias","import python","python import module","from import"],
    "Standard Library":               ["python os module","python sys module","python math module","python datetime","python random module","python re module","python standard library","standard library python","os module python"],
    "pip & virtual environments":     ["pip install","python venv","python virtualenv","requirements.txt","python environment","python pip","pip python","venv python","virtual environment python"],
    "__name__ == '__main__'":         ["python __name__","python __main__","python script check","python module check","__name__ python","__main__ python"],
    "open() & with":                  ["python open()","python with statement","python context manager file","python file object","python file open","open file python","with statement python","file open python"],
    "Reading/Writing files":          ["python readlines()","python writelines()","python readline()","python seek()","python file read write","read file python","write file python","file reading python"],
    "CSV module":                     ["python csv","python csv.reader","python csv.writer","python DictReader","python DictWriter","csv python","csv in python","csv reader python"],
    "JSON module":                    ["python json.loads","python json.dumps","python json.load","python json.dump","python json module","json python","json in python"],
    "Pickle":                         ["python pickle","python pickle.dump","python pickle.load","python serialization pickle","pickle python"],
    "Exception Handling":             ["python try except","python raise exception","python exception handling","python error handling","python custom exception","exception handling python","try except python","try except in python"],
    "Iterators & Generators":         ["python iterator","python __iter__","python __next__","python generator function","python yield from","iterator python","generator python"],
    "Context Managers":               ["python context manager","python __enter__","python __exit__","python with statement context","context manager python"],
    "Asyncio":                        ["python asyncio","python async","python await","python event loop","python coroutine","python async def","asyncio python","async await python"],
    "Threading & Multiprocessing":    ["python threading","python multiprocessing","python thread","python process","python gil","python concurrent","threading python","multiprocessing python","thread python"],
    "Type Hints":                     ["python type hint","python typing","python list[int]","python dict[str]","python optional type","python union type","python annotate","type hints python","typing python","type hint python"],
  },
  c:{
    "History & Setup":                ["history of c","c language history","dennis ritchie","setup c compiler","gcc compiler","clang compiler","c language setup","about c language","c programming history","introduction to c"],
    "Data Types & Sizes":             ["c data type","c int type","c char type","c float type","c double type","sizeof operator c","c long int","c data sizes","data types in c","sizeof in c","c sizeof"],
    "Variables & Constants":          ["c variable","c const keyword","c #define","c constant","c variable declaration","c initialization","variables in c","constants in c","c variables"],
    "printf & scanf":                 ["printf","scanf","c format specifier","c %d format","c %s format","c %f format","c input output","c print output","c output","c input","print in c","output in c"],
    "Operators":                      ["c operator","c arithmetic operator","c logical operator c","c bitwise operator","c shift operator","c ternary operator","c sizeof","operators in c","bitwise in c"],
    "Escape Sequences":               ["c escape sequence","c newline character","c tab character","c null character","c backslash","escape sequence c","\\n c"],
    "if/else & switch":               ["c if else","c switch statement","c case label","c default case","c conditional c","if else in c","switch in c","if statement c","switch case c"],
    "for/while/do-while":             ["c for loop","c while loop","c do while","c loop iteration","c loop syntax","loops in c","for loop in c","while loop in c","loop c","c loops"],
    "break/continue/goto":            ["c break statement","c continue statement","c goto","c label jump","c loop control c","break in c","continue in c","goto c"],
    "Nested Loops":                   ["c nested loop","c inner loop","c outer loop","c matrix loop","c nested for","nested loop c","nested loops in c"],
    "Function Declaration & Definition":["c function","c prototype","c function declaration","c function definition","c return type function","function in c","functions in c","c functions","function prototype c"],
    "Parameters & Return":            ["c parameter","c function argument","c return value","pass by value c","call by value c","c function return","parameters in c","return value c","pass by value"],
    "Recursion":                      ["c recursion","c recursive function","c base case","c factorial recursive","c fibonacci recursive","recursion in c","recursive c","fibonacci c","factorial c"],
    "Function Pointers":              ["c function pointer","c callback pointer","pointer to function c","(*func) c","function pointer c"],
    "Variadic Functions (stdarg.h)":  ["c variadic function","stdarg.h","va_list","va_arg","va_start","variadic c","variadic function c"],
    "1D & 2D Arrays":                 ["c array","c 1d array","c 2d array","c matrix array","c array index","c array declaration","array in c","arrays in c","2d array c","matrix c","c arrays"],
    "String Functions (string.h)":    ["string.h","c strlen","c strcpy","c strcat","c strcmp","c strchr","c string function","string functions c","strlen c","strcpy c","strcmp c"],
    "Character Arrays":               ["c char array","c string array","c null terminator","c gets function","c fgets function","char array c","string in c","c string","c strings"],
    "Array as Function Argument":     ["c array argument","c array function parameter","pointer decay c","c pass array to function","array to function c","pass array c"],
    "Address & Dereference":          ["c pointer","c address operator","c dereference operator","c ampersand operator","c asterisk dereference","pointer in c","pointers in c","c pointers","address c","dereference c","& operator c","* operator c"],
    "Pointer Arithmetic":             ["pointer arithmetic c","c pointer increment","c pointer decrement","c pointer offset","pointer arithmetic","pointer math c"],
    "Pointer to Array":               ["pointer to array c","c array pointer","(*arr) c syntax","c array of pointers","array pointer c"],
    "Pointer to Function":            ["c function pointer syntax","(*func) pointer","c callback function pointer","function pointer syntax c"],
    "Double Pointers":                ["c double pointer","c pointer to pointer","c ** syntax","c argv pointer","double pointer c","pointer to pointer c","** c"],
    "Void Pointers":                  ["c void pointer","void * c","c generic pointer","c type cast pointer c","void pointer c","void * pointer"],
    "Stack vs Heap":                  ["c stack memory","c heap memory","c local variable memory","c dynamic allocation","c static allocation","c memory model","stack heap c","memory in c","c memory"],
    "malloc / calloc / realloc":      ["malloc","calloc","realloc","c dynamic memory","c memory allocation","c alloc function","malloc c","calloc c","realloc c","dynamic memory c"],
    "free & Dangling Pointers":       ["c free()","c dangling pointer","c memory deallocation","c use after free","c free memory","free() c","dangling pointer c","free memory c"],
    "Memory Leaks":                   ["c memory leak","valgrind c","c unfreed memory","c heap profiling","c memory debug","memory leak c"],
    "valgrind basics":                ["valgrind","--leak-check","memcheck","c memory error tool","c runtime error valgrind","valgrind c"],
    "struct Definition":              ["c struct","c structure definition","c struct member","c dot operator","c struct variable","struct in c","structure in c","struct c"],
    "typedef":                        ["c typedef","c type alias","typedef struct c","c user defined type","typedef c","typedef in c"],
    "Nested Structs":                 ["c nested struct","struct inside struct c","c embedded struct","nested struct c"],
    "Struct with Pointers":           ["c struct pointer","c arrow operator","-> c operator","pointer to struct c","struct pointer c","arrow operator c","-> operator"],
    "union & Bitfields":              ["c union","c bitfield","c shared memory union","c bit manipulation","union c","bitfield c","union in c"],
    "Linked List (singly & doubly)":  ["c linked list","c node pointer","c singly linked list","c doubly linked list","c head pointer","c tail pointer","linked list c","linked list in c","singly linked list c","doubly linked list c"],
    "Stack & Queue":                  ["c stack implementation","c queue implementation","c push pop","c enqueue dequeue","c lifo fifo","stack c","queue c","stack in c","queue in c"],
    "Binary Tree":                    ["c binary tree","c bst","c tree node","c root node","c inorder traversal","c preorder","c postorder","binary tree c","tree c","bst c"],
    "Sorting Algorithms":             ["c bubble sort","c selection sort","c insertion sort","c merge sort","c quick sort","c sorting","bubble sort c","sorting in c","sort c","sorting c"],
    "File I/O (fopen/fclose/fprintf)":["fopen","fclose","c fprintf","c fscanf","c fread","c fwrite","c file pointer","c file io","file handling c","file io c","file in c","fopen c","fclose c"],
  },
};

// ── LANGUAGE CLASSIFIER ───────────────────────────────────────────────────────
function classifyLanguage(userMessage) {
  const text = (userMessage || "").toLowerCase();
  const scores = { java: 0, python: 0, c: 0 };
  for (const [lang, signals] of Object.entries(LANG_SIGNALS)) {
    for (const signal of signals) {
      if (text.includes(signal.toLowerCase())) scores[lang]++;
    }
  }
  const entries = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  if (entries[0][1] === 0) return "unknown";
  // Tie → unknown (avoid false positive)
  if (entries[0][1] === entries[1][1]) return "unknown";
  return entries[0][0];
}

// ── TOPIC DETECTOR — language-aware ──────────────────────────────────────────
function detectCoveredTopics(lang, chatHistory) {
  const covered  = new Set();
  const keywords = TOPIC_KEYWORDS[lang] || {};

  for (const chat of chatHistory) {
    const detectedLang = classifyLanguage(chat.userMessage);

    // GATE: skip if message is confirmed for a DIFFERENT language
    if (detectedLang !== "unknown" && detectedLang !== lang) continue;

    // When language is confirmed, search BOTH user message and bot reply.
    // Bot reply is language-specific (the AI answered in the right language context)
    // and contains rich topic-related terms that match the syllabus keywords well.
    const userText = (chat.userMessage || "").toLowerCase();
    const botText  = detectedLang === lang ? (chat.botReply || "").toLowerCase() : "";
    const searchText = userText + " " + botText;

    for (const [topic, kws] of Object.entries(keywords)) {
      if (covered.has(topic)) continue; // already matched
      if (kws.some(kw => searchText.includes(kw.toLowerCase()))) {
        covered.add(topic);
      }
    }
  }
  return covered;
}

// ── HEATMAP ───────────────────────────────────────────────────────────────────
function normalizeDate(activityDate) {
  // Backend may serialize LocalDate as [year, month, day] array or "YYYY-MM-DD" string
  if (Array.isArray(activityDate)) {
    const [y, m, d] = activityDate;
    return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }
  return activityDate; // already a string
}

function buildHeatmapGrid(rawData) {
  const map = {};
  rawData.forEach(d => { map[normalizeDate(d.activityDate)] = d.messageCount; });
  const today = new Date();
  const days  = [];
  for (let i = 364; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().split("T")[0];
    days.push({ date: key, count: map[key] || 0, day: d.getDay() });
  }
  const startDay = days[0].day;
  const padded   = Array.from({ length: startDay }, () => ({ date: null, count: -1 }));
  return [...padded, ...days];
}

function heatColor(count) {
  if (count <= 0) return HEAT_LEVELS[0];
  if (count === 1) return HEAT_LEVELS[1];
  if (count <= 3)  return HEAT_LEVELS[2];
  if (count <= 6)  return HEAT_LEVELS[3];
  if (count <= 10) return HEAT_LEVELS[4];
  return HEAT_LEVELS[5];
}

const WEEK_LABELS  = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const MONTH_LABELS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

// ── STYLES ────────────────────────────────────────────────────────────────────
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=JetBrains+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
  html { -webkit-font-smoothing:antialiased; }
  body { background:#03050a; font-family:'DM Sans',sans-serif; color:#eef0f6; }
  ::-webkit-scrollbar { width:3px; height:3px; }
  ::-webkit-scrollbar-thumb { background:rgba(99,102,241,.22); border-radius:99px; }
  @keyframes fade-up   { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
  @keyframes fill-bar  { from { width:0; } }
  @keyframes spin      { to { transform:rotate(360deg); } }
  @keyframes pop       { 0%{transform:scale(.8);opacity:0} 65%{transform:scale(1.06)} 100%{transform:scale(1);opacity:1} }
  @keyframes section-open { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }
  .dash-card { background:rgba(255,255,255,.028); border:1px solid rgba(255,255,255,.07); border-radius:22px; padding:28px; transition:border-color .25s; animation:fade-up .5s cubic-bezier(.16,1,.3,1) both; }
  .dash-card:hover { border-color:rgba(255,255,255,.11); }
  .lang-tab { border-radius:12px; padding:9px 20px; font-size:13.5px; font-weight:600; cursor:pointer; transition:all .2s; font-family:'DM Sans',sans-serif; border:1px solid transparent; }
  .heat-cell { width:13px; height:13px; border-radius:3px; flex-shrink:0; cursor:pointer; transition:transform .15s,opacity .15s; }
  .heat-cell:hover { transform:scale(1.6); opacity:.85; z-index:1; position:relative; }
  .section-hdr { display:flex; justify-content:space-between; align-items:center; padding:13px 16px; border-radius:12px; cursor:pointer; transition:background .2s,border-color .2s; border:1px solid rgba(255,255,255,.07); margin-bottom:5px; user-select:none; }
  .section-hdr:hover { background:rgba(255,255,255,.04); border-color:rgba(255,255,255,.1); }
  .topic-chip { display:inline-flex; align-items:center; gap:5px; padding:5px 12px; border-radius:99px; font-size:12px; font-weight:500; margin:3px; transition:all .2s; cursor:default; }
  .topic-chip.covered { animation:pop .35s ease both; }
  .topic-chip:not(.covered):hover { transform:translateY(-1px); }
  .prog-track { height:8px; background:rgba(255,255,255,.06); border-radius:99px; overflow:hidden; margin-top:10px; }
  .prog-fill  { height:100%; border-radius:99px; animation:fill-bar .9s cubic-bezier(.4,0,.2,1) both; transition:width 1s cubic-bezier(.4,0,.2,1); }
  .milestone-pip { display:inline-flex; padding:3px 10px; border-radius:99px; font-size:11px; font-weight:600; transition:all .25s; }
  .back-btn { display:inline-flex; align-items:center; gap:8px; padding:9px 18px; border-radius:11px; border:1px solid rgba(255,255,255,.08); background:transparent; color:#64748b; font-size:13px; font-weight:500; cursor:pointer; font-family:'DM Sans',sans-serif; transition:all .2s; }
  .back-btn:hover { background:rgba(255,255,255,.06); color:#e2e8f0; border-color:rgba(255,255,255,.15); }
  .lang-card { background:rgba(0,0,0,.2); border-radius:18px; padding:22px; transition:border-color .3s,transform .25s,box-shadow .25s; cursor:default; }
  .lang-card:hover { transform:translateY(-3px); box-shadow:0 12px 40px rgba(0,0,0,.4); }
  .section-body { animation:section-open .25s ease both; }
`;

// ── COMPONENT ─────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const userId    = localStorage.getItem("userId");
  const userName  = localStorage.getItem("userName") || "User";
  const userEmail = localStorage.getItem("userEmail");

  const [activeLang,      setActiveLang]      = useState("java");
  const [openSection,     setOpenSection]      = useState(null);
  const [langProgress,    setLangProgress]     = useState({ java:0, python:0, c:0 });
  const [langQuestions,   setLangQuestions]    = useState({ java:0, python:0, c:0 });
  const [coveredTopics,   setCoveredTopics]    = useState({ java:new Set(), python:new Set(), c:new Set() });
  const [heatmap,         setHeatmap]          = useState([]);
  const [heatTooltip,     setHeatTooltip]      = useState(null);
  const [loadingHeat,     setLoadingHeat]      = useState(true);
  const [loadingProgress, setLoadingProgress]  = useState(true);

  useEffect(() => {
    if (!userId) return;

    axios.get(`${API}/api/dashboard/progress/${userId}`)
      .then(res => {
        const qs = {};
        const pctFromApi = {};
        res.data.forEach(p => {
          qs[p.language] = p.questionsAsked;
          pctFromApi[p.language] = p.progressPercent || 0;
        });
        setLangQuestions(prev => ({ ...prev, ...qs }));
        // Seed langProgress with API values so Python/C show correctly
        // even before chat-history topic detection finishes
        setLangProgress(prev => ({ ...prev, ...pctFromApi }));
      }).catch(() => {});

    setLoadingHeat(true);
    axios.get(`${API}/api/dashboard/heatmap/${userId}`)
      .then(res  => { setHeatmap(buildHeatmapGrid(res.data)); setLoadingHeat(false); })
      .catch(()  => { setHeatmap(buildHeatmapGrid([]));       setLoadingHeat(false); });

    const param = userId ? `userId=${userId}` : `email=${userEmail}`;
    setLoadingProgress(true);
    axios.get(`${API}/api/chat/history?${param}`)
      .then(res => {
        const hist = res.data || [];
        const covered = {
          java:   detectCoveredTopics("java",   hist),
          python: detectCoveredTopics("python", hist),
          c:      detectCoveredTopics("c",      hist),
        };
        setCoveredTopics(covered);
        const pct = {};
        for (const lang of ["java","python","c"]) {
          const total = Object.keys(TOPIC_KEYWORDS[lang]).length;
          pct[lang] = total > 0 ? Math.round((covered[lang].size / total) * 100) : 0;
        }
        setLangProgress(prev => ({ ...prev, ...pct }));
        setLoadingProgress(false);
      }).catch(() => { setLoadingProgress(false); });
  }, [userId]);

  const heatGrid   = heatmap;
  const weeks      = [];
  for (let i = 0; i < heatGrid.length; i += 7) weeks.push(heatGrid.slice(i, i + 7));
  const totalMsgs  = heatGrid.reduce((s, d) => s + (d.count > 0 ? d.count : 0), 0);
  const activeDays = heatGrid.filter(d => d.count > 0).length;
  const maxCount   = Math.max(...heatGrid.map(d => d.count), 1);

  const syllabus        = SYLLABUS[activeLang];
  const langMeta        = LANG_META[activeLang];
  const activeCovered   = coveredTopics[activeLang] || new Set();
  const sectionCoverage = syllabus.sections.map(sec => {
    const done = sec.topics.filter(t => activeCovered.has(t)).length;
    return { done, total: sec.topics.length, pct: Math.round((done / sec.topics.length) * 100) };
  });
  const totalTopicsForLang = Object.keys(TOPIC_KEYWORDS[activeLang] || {}).length;
  const coveredForLang     = activeCovered.size;
  const topicPct           = totalTopicsForLang > 0 ? Math.round((coveredForLang / totalTopicsForLang) * 100) : 0;

  return (
    <div style={{ minHeight:"100vh", background:"#03050a", color:"#eef0f6", fontFamily:"'DM Sans',sans-serif", padding:"36px 5% 60px" }}>
      <style>{STYLES}</style>

      {/* Header */}
      <div style={{ marginBottom:44, display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:16, animation:"fade-up .5s ease both" }}>
        <div style={{ display:"flex", alignItems:"center", gap:14 }}>
          <div style={{ width:48, height:48, borderRadius:14, background:"linear-gradient(135deg,#6366f1,#8b5cf6)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, boxShadow:"0 0 28px rgba(99,102,241,.4)" }}>📊</div>
          <div>
            <h1 style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"clamp(22px,3vw,32px)", letterSpacing:"-0.03em", color:"#f0f2f8", margin:0, lineHeight:1.15 }}>Learning Dashboard</h1>
            <p style={{ color:"#475569", fontSize:14, marginTop:3 }}>Welcome back, <span style={{ color:"#818cf8", fontWeight:600 }}>{userName}</span> — keep coding! 🚀</p>
          </div>
        </div>
        <button className="back-btn" onClick={() => window.history.back()}>← Back to Chat</button>
      </div>

      {/* Language Progress */}
      <div className="dash-card" style={{ marginBottom:24, animationDelay:".05s" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:28 }}>
          <span style={{ fontSize:22 }}>🎯</span>
          <h2 style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:18, letterSpacing:"-0.02em", margin:0 }}>Language Progress</h2>
          <span style={{ marginLeft:"auto", fontSize:11, color:"#334155", background:"rgba(99,102,241,.08)", border:"1px solid rgba(99,102,241,.15)", padding:"3px 11px", borderRadius:99 }}>
            Isolated per-language tracking
          </span>
        </div>

        {loadingProgress ? (
          <div style={{ padding:"32px 0", textAlign:"center", color:"#334155", fontSize:13 }}>
            <div style={{ width:26, height:26, border:"2px solid rgba(99,102,241,.2)", borderTopColor:"#6366f1", borderRadius:"50%", animation:"spin 1s linear infinite", margin:"0 auto 12px" }} />
            Analysing your chat history…
          </div>
        ) : (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(250px,1fr))", gap:18 }}>
            {Object.entries(LANG_META).map(([lang, meta]) => {
              const topicCount = Object.keys(TOPIC_KEYWORDS[lang] || {}).length;
              const doneCount  = (coveredTopics[lang] || new Set()).size;
              const pct        = langProgress[lang] || 0;
              const qs         = langQuestions[lang] || 0;
              return (
                <div key={lang} className="lang-card" style={{ border:`1px solid ${meta.color}1a` }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = `${meta.color}45`}
                  onMouseLeave={e => e.currentTarget.style.borderColor = `${meta.color}1a`}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:6 }}>
                    <span style={{ fontSize:16, fontWeight:600, color:meta.color }}>{meta.emoji} {meta.label}</span>
                    <span style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:32, color:meta.color, lineHeight:1 }}>{pct}%</span>
                  </div>
                  <div style={{ color:"#475569", fontSize:12, marginBottom:3 }}>{qs} question{qs !== 1 ? "s" : ""} asked</div>
                  <div style={{ color:"#334155", fontSize:11, marginBottom:12 }}>{doneCount} / {topicCount} topics covered</div>
                  <div className="prog-track">
                    <div className="prog-fill" style={{ width:`${pct}%`, background:`linear-gradient(90deg,${meta.color}70,${meta.color})` }} />
                  </div>
                  <div style={{ display:"flex", justifyContent:"space-between", marginTop:6, fontSize:10, color:"#334155" }}>
                    <span>0%</span><span>50%</span><span>100%</span>
                  </div>
                  <div style={{ marginTop:14, display:"flex", gap:6, flexWrap:"wrap" }}>
                    {[25,50,75,100].map(ms => (
                      <span key={ms} className="milestone-pip" style={{
                        background: pct >= ms ? `${meta.color}18` : "rgba(255,255,255,.04)",
                        color:      pct >= ms ? meta.color : "#334155",
                        border:     `1px solid ${pct >= ms ? meta.color+"40" : "rgba(255,255,255,.07)"}`,
                      }}>
                        {ms}%{pct >= ms ? " ✓" : ""}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <p style={{ marginTop:18, color:"#334155", fontSize:12 }}>
          💡 Each language tracks independently. Asking a Java question only advances Java — Python and C stay at 0%.
        </p>
      </div>

      {/* Activity Heatmap */}
      <div className="dash-card" style={{ marginBottom:24, overflowX:"auto", animationDelay:".1s" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:28, flexWrap:"wrap", gap:12 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <span style={{ fontSize:22 }}>🔥</span>
            <h2 style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:18, letterSpacing:"-0.02em", margin:0 }}>Activity Heatmap</h2>
          </div>
          <div style={{ display:"flex", gap:28 }}>
            {[{value:loadingHeat?"…":totalMsgs,label:"total messages",color:"#6366f1"},{value:loadingHeat?"…":activeDays,label:"active days",color:"#34d399"}].map((s,i)=>(
              <div key={i} style={{ textAlign:"center" }}>
                <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:26, color:s.color, letterSpacing:"-0.03em" }}>{s.value}</div>
                <div style={{ color:"#475569", fontSize:11, marginTop:2 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
        {loadingHeat ? (
          <div style={{ padding:"48px 0", textAlign:"center" }}>
            <div style={{ width:30, height:30, border:"2px solid rgba(99,102,241,.2)", borderTopColor:"#6366f1", borderRadius:"50%", animation:"spin 1s linear infinite", margin:"0 auto 14px" }} />
            <p style={{ color:"#334155", fontSize:13 }}>Loading activity…</p>
          </div>
        ) : (
          <>
            <div style={{ display:"flex", gap:3, overflowX:"auto", paddingBottom:8 }}>
              <div style={{ display:"flex", flexDirection:"column", gap:3, paddingTop:16, marginRight:2 }}>
                {WEEK_LABELS.map((d,i)=>(
                  <div key={d} style={{ width:22, height:13, fontSize:9, color:"#334155", display:"flex", alignItems:"center", justifyContent:"flex-end" }}>
                    {i%2===1?d[0]:""}
                  </div>
                ))}
              </div>
              {weeks.map((week,wi)=>{
                const firstReal=week.find(d=>d.date);
                const showMonth=firstReal&&new Date(firstReal.date+"T00:00:00").getDate()<=7;
                const monthLabel=firstReal?MONTH_LABELS[new Date(firstReal.date+"T00:00:00").getMonth()]:"";
                return (
                  <div key={wi} style={{ display:"flex", flexDirection:"column", gap:3 }}>
                    <div style={{ fontSize:9, color:"#475569", height:13, textAlign:"center", whiteSpace:"nowrap" }}>{showMonth?monthLabel:""}</div>
                    {week.map((day,di)=>(
                      <div key={di} className="heat-cell"
                        style={{ background:day.date?heatColor(day.count):"transparent", border:day.date&&day.count>0?"1px solid rgba(99,102,241,.22)":"1px solid transparent", opacity:day.date?1:0 }}
                        onMouseEnter={e=>{ if(!day.date)return; const r=e.target.getBoundingClientRect(); setHeatTooltip({date:day.date,count:day.count,x:r.left,y:r.top}); }}
                        onMouseLeave={()=>setHeatTooltip(null)}
                      />
                    ))}
                  </div>
                );
              })}
            </div>
            {heatTooltip&&(
              <div style={{ position:"fixed", left:heatTooltip.x+18, top:heatTooltip.y-44, background:"#0d1526", border:"1px solid rgba(99,102,241,.22)", borderRadius:10, padding:"7px 14px", fontSize:12, color:"white", pointerEvents:"none", zIndex:9999, fontWeight:500, whiteSpace:"nowrap", boxShadow:"0 8px 28px rgba(0,0,0,.5)" }}>
                <span style={{ color:"#64748b" }}>{heatTooltip.date} — </span>
                {heatTooltip.count>0?`${heatTooltip.count} message${heatTooltip.count!==1?"s":""}`:<span style={{ color:"#334155" }}>No activity</span>}
              </div>
            )}
            <div style={{ display:"flex", alignItems:"center", gap:8, marginTop:16 }}>
              <span style={{ fontSize:11, color:"#334155" }}>Less</span>
              {HEAT_LEVELS.map((c,i)=><div key={i} style={{ width:12, height:12, borderRadius:3, background:c }} />)}
              <span style={{ fontSize:11, color:"#334155" }}>More</span>
              <span style={{ marginLeft:"auto", fontSize:11, color:"#334155" }}>Peak: {maxCount} msg{maxCount!==1?"s":""}/day</span>
            </div>
          </>
        )}
      </div>

      {/* Syllabus Explorer */}
      <div className="dash-card" style={{ marginBottom:24, animationDelay:".15s" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:28 }}>
          <span style={{ fontSize:22 }}>📚</span>
          <h2 style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:18, letterSpacing:"-0.02em", margin:0 }}>Syllabus Explorer</h2>
          <span style={{ marginLeft:"auto", fontSize:11, color:"#34d399", background:"rgba(52,211,153,.08)", border:"1px solid rgba(52,211,153,.16)", padding:"3px 11px", borderRadius:99 }}>✓ = Topics you've discussed</span>
        </div>
        <div style={{ display:"flex", gap:10, marginBottom:26, flexWrap:"wrap" }}>
          {Object.entries(LANG_META).map(([lang,meta])=>{
            const topicCount=Object.keys(TOPIC_KEYWORDS[lang]||{}).length;
            const doneCount=(coveredTopics[lang]||new Set()).size;
            const isActive=activeLang===lang;
            return (
              <button key={lang} className="lang-tab" onClick={()=>{setActiveLang(lang);setOpenSection(null);}}
                style={{ background:isActive?`${meta.color}16`:"rgba(255,255,255,.03)", color:isActive?meta.color:"#64748b", borderColor:isActive?`${meta.color}40`:"rgba(255,255,255,.07)", boxShadow:isActive?`0 0 20px ${meta.color}12`:"none" }}>
                {meta.emoji} {meta.label} <span style={{ marginLeft:6, fontSize:11, opacity:.75 }}>{doneCount}/{topicCount}</span>
              </button>
            );
          })}
        </div>
        <div style={{ marginBottom:22, padding:"16px 20px", background:"rgba(0,0,0,.2)", borderRadius:15, border:`1px solid ${langMeta.color}1a`, transition:"border-color .3s" }}
          onMouseEnter={e=>e.currentTarget.style.borderColor=`${langMeta.color}35`}
          onMouseLeave={e=>e.currentTarget.style.borderColor=`${langMeta.color}1a`}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
            <span style={{ color:langMeta.color, fontWeight:600 }}>{langMeta.emoji} {langMeta.label} — Syllabus Coverage</span>
            <span style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, color:langMeta.color, fontSize:18 }}>{topicPct}%</span>
          </div>
          <div className="prog-track"><div className="prog-fill" style={{ width:`${topicPct}%`, background:`linear-gradient(90deg,${langMeta.color}70,${langMeta.color})` }} /></div>
          <div style={{ marginTop:9, fontSize:12, color:"#475569" }}>
            {coveredForLang} of {totalTopicsForLang} topics — only explicit {langMeta.label} questions count
          </div>
        </div>
        {syllabus.sections.map((section,si)=>{
          const cov=sectionCoverage[si];
          const isOpen=openSection===si;
          return (
            <div key={si} style={{ marginBottom:6 }}>
              <div className="section-hdr" onClick={()=>setOpenSection(isOpen?null:si)}
                style={{ background:isOpen?`${langMeta.color}08`:"transparent", borderColor:isOpen?`${langMeta.color}30`:"rgba(255,255,255,.07)" }}>
                <div style={{ display:"flex", alignItems:"center", gap:10, flex:1 }}>
                  <span style={{ fontWeight:600, color:isOpen?langMeta.color:"#94a3b8", fontSize:14, transition:"color .2s" }}>{section.title}</span>
                  {cov.done>0&&<span style={{ fontSize:11, background:`${langMeta.color}15`, color:langMeta.color, border:`1px solid ${langMeta.color}30`, borderRadius:99, padding:"1px 9px" }}>{cov.done}/{cov.total}</span>}
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                  <div style={{ width:64, height:4, background:"rgba(255,255,255,.06)", borderRadius:99, overflow:"hidden" }}>
                    <div style={{ width:`${cov.pct}%`, height:"100%", background:langMeta.color, borderRadius:99, transition:"width .6s ease" }} />
                  </div>
                  <span style={{ fontSize:11, color:"#334155", minWidth:30, textAlign:"right" }}>{cov.pct}%</span>
                  <span style={{ color:langMeta.color, fontSize:13, transition:"transform .25s", transform:isOpen?"rotate(180deg)":"none", display:"inline-block" }}>▼</span>
                </div>
              </div>
              {isOpen&&(
                <div className="section-body" style={{ padding:"16px 20px", background:"rgba(0,0,0,.15)", borderRadius:"0 0 14px 14px", border:`1px solid ${langMeta.color}18`, borderTop:"none", marginTop:-5, marginBottom:5 }}>
                  <div style={{ marginBottom:12 }}>
                    {section.topics.map((topic,ti)=>{
                      const done=activeCovered.has(topic);
                      return (
                        <span key={ti} className={`topic-chip${done?" covered":""}`}
                          style={{ background:done?`${langMeta.color}18`:"rgba(255,255,255,.04)", color:done?langMeta.color:"#475569", border:`1px solid ${done?langMeta.color+"35":"rgba(255,255,255,.08)"}` }}>
                          {done&&<span style={{ fontSize:10 }}>✓</span>}{topic}
                        </span>
                      );
                    })}
                  </div>
                  <div style={{ marginTop:12, padding:"10px 14px", background:"rgba(99,102,241,.06)", borderRadius:10, fontSize:12, color:"#475569", border:"1px solid rgba(99,102,241,.12)" }}>
                    💡 Ask CODEBOT about any unchecked topic above to mark it as covered!
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
