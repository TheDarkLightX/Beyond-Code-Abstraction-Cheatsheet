# Software Abstraction Cheat Sheet
## How Formal Methods Compress Programs into Essential Structure

Abstraction here means: **forget** some implementation detail (mutation, allocation, scheduling, evaluation order, pointer layout…)
while **preserving** the structure you need to reason about a property (correctness, safety, liveness, equivalence).

> Many examples are intentionally **simplified** to highlight the math.  
> When a model is a toy (e.g., email regex), it’s labeled as such.

---

# PART I: FOUNDATIONAL MODELS OF COMPUTATION

---

## 1. Lambda Calculus

**Core Idea:** Everything is a function. Data, control flow, recursion—all encoded as function application.

**Notation:** `λx.body` defines function, `(f a)` applies function

### Example 1: Factorial

**Code (Python):**
```python
def factorial(n):
    result = 1
    for i in range(1, n + 1):
        result *= i
    return result
```

**Lambda Calculus:**
```
fact = Y (λf. λn. if (iszero n) 1 (mult n (f (pred n))))

where:
  Y    = λf.(λx.f(x x))(λx.f(x x))     -- fixed-point combinator
  mult = λm.λn.λf.m(n f)               -- multiplication on Church numerals
  pred = λn.λf.λx.n(λg.λh.h(g f))(λu.x)(λu.u)
```

**Compression:** 
- Code: 5 lines, mutable state, loop construct, return
- Lambda: 1 expression. No mutation, no loops, no special constructs. Just functions.

---

### Example 2: Boolean Logic (AND)

**Code (Python):**
```python
def and_gate(a, b):
    if a == True:
        if b == True:
            return True
        else:
            return False
    else:
        return False
```

**Lambda Calculus:**
```
TRUE  = λx.λy.x
FALSE = λx.λy.y
AND   = λp.λq.p q p
```

**Compression:**
- Code: 8 lines, conditionals, boolean type, return statements
- Lambda: 3 definitions. Booleans ARE their own if-then-else behavior.

---

### Example 3: Linked List (cons, car, cdr)

**Code (Python):**
```python
class Node:
    def __init__(self, head, tail):
        self.head = head
        self.tail = tail

def cons(h, t): return Node(h, t)
def car(lst): return lst.head
def cdr(lst): return lst.tail
```

**Lambda Calculus:**
```
CONS = λh.λt.λf.f h t
CAR  = λp.p (λx.λy.x)
CDR  = λp.p (λx.λy.y)
```

**Compression:**
- Code: Class definition, object allocation, attribute access
- Lambda: A pair is a function waiting for a selector. No objects, no memory model.

---

## 2. Turing Machines

**Core Idea:** Computation as mechanical state transitions over tape symbols.

**Notation:** δ(state, symbol) → (new_state, write_symbol, direction)

### Example 1: Increment Binary Number

**Code (Python):**
```python
def increment_binary(bits):
    carry = 1
    result = []
    for bit in reversed(bits):
        if carry:
            if bit == '0':
                result.append('1')
                carry = 0
            else:
                result.append('0')
                carry = 1
        else:
            result.append(bit)
    if carry:
        result.append('1')
    return ''.join(reversed(result))
```

**Turing Machine:**
```
States: {qcarry, halt}
Alphabet: {0, 1, □}

Assume the head starts on the **rightmost bit** (least-significant bit).

Transitions (add 1 with carry):
  δ(qcarry, 0) = (halt,    1, L)   -- flip 0→1, done
  δ(qcarry, 1) = (qcarry,  0, L)   -- flip 1→0, carry continues left
  δ(qcarry, □) = (halt,    1, L)   -- overflow: ran off left end, write new 1
```

**Compression:**
- Code: 15 lines, arrays, iteration, conditionals, string manipulation
- TM: 3 transition rules. The entire algorithm is a small table.

---

### Example 2: Palindrome Checker

**Code (Python):**
```python
def is_palindrome(s):
    left, right = 0, len(s) - 1
    while left < right:
        if s[left] != s[right]:
            return False
        left += 1
        right -= 1
    return True
```

**Turing Machine:**
```
States: {q0, q1a, q1b, q2, accept, reject}
Alphabet: {a, b, X, □}

Transitions:
  δ(q0, a) = (q1a, X, R)     -- mark first 'a', remember it
  δ(q0, b) = (q1b, X, R)     -- mark first 'b', remember it
  δ(q0, X) = (q0, X, R)      -- skip marked
  δ(q0, □) = (accept, □, R)  -- empty/all matched
  
  δ(q1a, a|b) = (q1a, a|b, R) -- scan right
  δ(q1a, □) = (q2, □, L)      -- hit end
  δ(q1a, X) = (q1a, X, R)     -- skip marked
  
  δ(q2, a) = (q0, X, L)       -- match! mark and restart
  δ(q2, b) = (reject, b, R)   -- mismatch
  
  [similar for q1b...]
```

**Compression:**
- Code: Index arithmetic, bounds checking, comparison semantics implicit
- TM: Explicit state for "what am I looking for?" Everything is local.

---

### Example 3: Copy String

**Code (Python):**
```python
def copy_string(s):
    return s + '#' + s
```

**Turing Machine:**
```
States: {scan, mark, copy, return, cleanup, halt}

Idea:
  1. Mark first unmarked symbol in input
  2. Scan to separator, then to end of output
  3. Write copied symbol
  4. Return to marked position
  5. Repeat until all copied
```

**Compression:**
- Code: One line—but hides memory allocation, string concatenation
- TM: ~10 transitions. Makes explicit: you can only see one cell at a time, copying requires back-and-forth movement.

---

## 3. Finite State Machines / Automata

**Core Idea:** Computation with finite memory. Captures "modes" and "transitions."

**Notation:** (States, Alphabet, δ, start, accept)

### Example 1: Vending Machine

**Code (Python):**
```python
class VendingMachine:
    def __init__(self):
        self.balance = 0
    
    def insert_coin(self, amount):
        self.balance += amount
        if self.balance >= 100:
            return "ready"
        return "collecting"
    
    def dispense(self):
        if self.balance >= 100:
            self.balance -= 100
            return "dispensed"
        return "insufficient"
    
    def refund(self):
        amt = self.balance
        self.balance = 0
        return f"refunded {amt}"
```

**Finite State Machine:**

> Note: the diagram below assumes a *fixed* 25¢ coin and a 100¢ price; the code above is written to match that assumption.
```
        ┌─coin(25)─┐    ┌─coin(25)─┐    ┌─coin(25)─┐    ┌─coin(25)─┐
        ▼          │    ▼          │    ▼          │    ▼          │
    ┌──────┐   ┌──────┐   ┌──────┐   ┌──────┐   ┌──────┐
───▶│  0¢  │──▶│ 25¢  │──▶│ 50¢  │──▶│ 75¢  │──▶│ 100¢ │
    └──────┘   └──────┘   └──────┘   └──────┘   └──────┘
        │          │          │          │          │
        └─refund───┴──refund──┴──refund──┴─refund───│
                                                    │
                                            dispense│
                                                    ▼
                                               [done]
```

**Compression:**
- Code: Class, methods, mutable integer, conditionals
- FSM: A diagram. You SEE the entire behavior at once.

---

### Example 2: Email Validator (simplified)

> Caveat: real email syntax (RFC 5322) is far more complex. This example is a *toy regular language* chosen to fit a small automaton.

**Code (Python):**
```python
import re
def is_valid_email(s):
    pattern = r'^[a-zA-Z0-9]+@[a-zA-Z0-9]+\.[a-zA-Z]{2,}$'
    return bool(re.match(pattern, s))
```

**Finite Automaton:**
```
                    [a-z0-9]                [a-z0-9]               [a-z]
                   ┌──────┐                ┌──────┐               ┌─────┐
                   ▼      │                ▼      │               ▼     │
    ┌─────┐   ┌─────────┐     @     ┌─────────┐    .    ┌─────┐   ┌─────────┐
───▶│start│──▶│ local   │─────────▶│ domain  │────────▶│ tld │──▶│(accept) │
    └─────┘   └─────────┘          └─────────┘         └─────┘   └─────────┘
              [a-z0-9]+             [a-z0-9]+           [a-z]{2,}
```

**Compression:**
- Code: Regex (itself a compression!), library call, boolean conversion
- FA: Visual grammar. Each path through = valid string.

---

### Example 3: Traffic Light Controller

**Code (Python):**
```python
class TrafficLight:
    def __init__(self):
        self.state = 'green'
        self.timer = 0
    
    def tick(self):
        self.timer += 1
        if self.state == 'green' and self.timer >= 30:
            self.state = 'yellow'
            self.timer = 0
        elif self.state == 'yellow' and self.timer >= 5:
            self.state = 'red'
            self.timer = 0
        elif self.state == 'red' and self.timer >= 30:
            self.state = 'green'
            self.timer = 0
        return self.state
```

**Timed Automaton:**
```
         ┌───────────────────────────────────────┐
         │                                       │
         ▼           t≥30           t≥5          │t≥30
    ┌─────────┐  ────────▶  ┌────────┐  ─────▶  ┌─────┐
───▶│  GREEN  │             │ YELLOW │          │ RED │
    │  t:=0   │             │  t:=0  │          │ t:=0│
    └─────────┘             └────────┘          └─────┘
```

**Compression:**
- Code: Class, timer variable, cascading conditionals
- Timed Automaton: States + clock guards. Timing IS the structure.

---

---

## 3.5 Regular Expressions and Context-Free Structure (Regex, CFG, PDA)

Finite automata capture **regular languages**. Two closely related (and commonly “missing”) abstractions:

### Regular Expressions (Regex) ⇄ NFA ⇄ DFA

A regex is a **syntactic compression** of a finite automaton (Thompson construction builds an NFA; subset construction determinizes it).

Example regex (toy):
```
(a|b)*abb
```

Interpretation: “any a/b string ending with `abb`.”  
A DFA for this has a small finite number of states tracking the longest suffix matching a prefix of `abb`.

### Context-Free Grammars (CFG) ⇄ Pushdown Automata (PDA)

CFGs and PDAs capture **nested structure** (a stack), which finite automata cannot.

Balanced parentheses:
```
S → SS | "(" S ")" | ε
```

PDA intuition:
- read `(` → push
- read `)` → pop (reject if empty)
- accept if stack empty at end

**Compression:**  
- Regex/FA: finite “mode memory”  
- CFG/PDA: finite control + *unbounded stack* (nesting depth becomes stack height)



## 4. Recursive Function Theory (Primitive Recursion)

**Core Idea:** Build functions from zero, successor, projection, composition, and primitive recursion.

**Notation:** 
- Z = 0, S(n) = n+1, π_i(x₁...xₙ) = xᵢ
- h = Cn[f, g₁...gₙ] (composition)
- h = Pr[f, g] (primitive recursion)

### Example 1: Addition

**Code (Python):**
```python
def add(m, n):
    result = m
    for _ in range(n):
        result += 1
    return result
```

**Primitive Recursion:**
```
add(m, 0)    = m                    -- base case
add(m, S(n)) = S(add(m, n))         -- recursive case

Formally: add = Pr[π₁, Cn[S, π₃]]
```

**Compression:**
- Code: Loop, mutation, range object
- PR: Two equations. Addition is "do successor n times."

---

### Example 2: Multiplication

**Code (Python):**
```python
def mult(m, n):
    result = 0
    for _ in range(n):
        result += m
    return result
```

**Primitive Recursion:**
```
mult(m, 0)    = 0                   -- base case
mult(m, S(n)) = add(m, mult(m, n))  -- recursive case

Formally: mult = Pr[Z, Cn[add, π₁, π₃]]
```

**Compression:**
- Code: Loop, accumulator, compound assignment
- PR: Multiplication is "do addition n times." Composition of simpler operations.

---

### Example 3: Predecessor (pred(0)=0, pred(n+1)=n)

**Code (Python):**
```python
def pred(n):
    if n == 0:
        return 0
    return n - 1
```

**Primitive Recursion:**
```
pred(0)    = 0
pred(S(n)) = n

Formally: pred = Pr[Z, π₁]
```

**Compression:**
- Code: Conditional, subtraction operator (assumes subtraction exists)
- PR: The predecessor IS the recursion parameter. Elegantly circular definition.

---

# PART II: SEMANTIC FRAMEWORKS

---

## 5. Denotational Semantics

**Core Idea:** Programs denote mathematical objects (typically functions). Meaning is compositional.

**Notation:** ⟦program⟧ : Environment → Value

### Example 1: Arithmetic Expression

**Code:**
```python
# Expression: (x + 3) * y
def expr(env):
    return (env['x'] + 3) * env['y']
```

**Denotational Semantics:**
```
⟦(x + 3) * y⟧ = λρ. ⟦x + 3⟧ρ × ⟦y⟧ρ
              = λρ. (⟦x⟧ρ + ⟦3⟧ρ) × ⟦y⟧ρ
              = λρ. (ρ(x) + 3) × ρ(y)

where ρ : Var → ℤ is the environment
```

**Compression:**
- Code: Dictionary lookup, arithmetic operators, function definition
- Denotational: The expression IS a function from environments to integers. Pure math.

---

### Example 2: While Loop

**Code:**
```python
# while x > 0: x = x - 1
x = 5
while x > 0:
    x = x - 1
# x is now 0
```

**Denotational Semantics:**
```
⟦while b do c⟧ = fix(F)

where F = λφ.λσ. if ⟦b⟧σ = true 
                  then φ(⟦c⟧σ) 
                  else σ

⟦while x>0 do x:=x-1⟧ = fix(λφ.λσ. if σ(x)>0 
                                    then φ(σ[x ↦ σ(x)-1])
                                    else σ)
```

**Compression:**
- Code: Mutable state, control flow, termination implicit
- Denotational: Loop is a fixed point of a state transformer. Captures that iteration = fixed point.

---

### Example 3: Function Definition

**Code:**
```python
def double(n):
    return n * 2

result = double(5)  # result = 10
```

**Denotational Semantics:**
```
⟦def f(x): return e⟧ρ = ρ[f ↦ λv.⟦e⟧ρ[x ↦ v]]

⟦def double(n): return n*2⟧ρ = ρ[double ↦ λv.v × 2]

⟦double(5)⟧ρ' = (ρ'(double))(5) = (λv.v × 2)(5) = 10
```

**Compression:**
- Code: Function definition, parameter binding, return, call
- Denotational: Functions denote mathematical functions. Definition = environment extension.

---

## 6. Operational Semantics (Small-Step)

**Core Idea:** Meaning defined by reduction rules. How does the program step?

**Notation:** ⟨config⟩ → ⟨config'⟩

### Example 1: Arithmetic Reduction

**Code Execution Trace:**
```python
(2 + 3) * 4
= 5 * 4        # addition first
= 20           # then multiplication
```

**Small-Step Operational Semantics:**
```
⟨(2 + 3) * 4, σ⟩ 
  → ⟨5 * 4, σ⟩           by rule: ⟨n₁ + n₂, σ⟩ → ⟨n₁+n₂, σ⟩
  → ⟨20, σ⟩              by rule: ⟨n₁ * n₂, σ⟩ → ⟨n₁×n₂, σ⟩

Rules:
  ⟨e₁, σ⟩ → ⟨e₁', σ'⟩
  ─────────────────────────     (left operand reduces)
  ⟨e₁ ⊕ e₂, σ⟩ → ⟨e₁' ⊕ e₂, σ'⟩
```

**Compression:**
- Code trace: Shows values, implicit rules
- SOS: Explicit inference rules. Defines exactly what "one step" means.

---

### Example 2: Conditional Execution

**Code:**
```python
x = 5
if x > 0:
    y = 1
else:
    y = -1
# State: {x: 5, y: 1}
```

**Small-Step Operational Semantics:**
```
⟨if x>0 then y:=1 else y:=-1, {x↦5}⟩
  → ⟨if true then y:=1 else y:=-1, {x↦5}⟩    by VAR, GT
  → ⟨y:=1, {x↦5}⟩                              by IF-TRUE
  → ⟨skip, {x↦5, y↦1}⟩                         by ASSIGN

Rules:
  ⟦b⟧σ = true
  ────────────────────────────────────          IF-TRUE
  ⟨if b then c₁ else c₂, σ⟩ → ⟨c₁, σ⟩
```

**Compression:**
- Code: 5 lines, implicit evaluation order
- SOS: Each step justified by a rule. Complete execution model in ~5 rules.

---

### Example 3: Variable Assignment

**Code:**
```python
x = 3
x = x + 1
# x is now 4
```

**Small-Step Operational Semantics:**
```
⟨x := x + 1, {x↦3}⟩
  → ⟨x := 3 + 1, {x↦3}⟩      by VAR: ⟨x, σ⟩ → ⟨σ(x), σ⟩
  → ⟨x := 4, {x↦3}⟩          by ADD
  → ⟨skip, {x↦4}⟩            by ASSIGN: ⟨x := n, σ⟩ → ⟨skip, σ[x↦n]⟩
```

**Compression:**
- Code: Assignment semantics hidden in language
- SOS: Explicit state transformer. Shows store update operation.

---

## 7. Axiomatic Semantics (Hoare Logic)

**Core Idea:** Meaning = what you can prove. Specify pre/post conditions.

**Notation:** {P} C {Q} — "If P holds before C, then Q holds after"

### Example 1: Simple Assignment

**Code:**
```python
# Precondition: x can be anything
y = x + 1
# Postcondition: y = x + 1
```

**Hoare Triple:**
```
{x = n}
  y := x + 1
{y = n + 1}

Derived using Assignment Axiom:
  {P[e/x]} x := e {P}
  
Here: {(y = n + 1)[x + 1 / y]} y := x + 1 {y = n + 1}
    = {x + 1 = n + 1}  y := x + 1  {y = n + 1}
    = {x = n}  y := x + 1  {y = n + 1}  ✓
```

**Compression:**
- Code: Just the assignment, intent unclear
- Hoare: Specifies contract. What goes in, what comes out.

---

### Example 2: Loop with Invariant

**Code:**
```python
# Sum 1 to n
s = 0
i = 0
while i < n:
    i = i + 1
    s = s + i
# s = 1 + 2 + ... + n = n(n+1)/2
```

**Hoare Logic:**
```
{n ≥ 0}

s := 0; i := 0;

{INVARIANT: s = i(i+1)/2 ∧ i ≤ n}
while i < n do
    i := i + 1;
    s := s + i
{s = n(n+1)/2}

Proof obligations:
  1. {n ≥ 0} s:=0; i:=0 {s = i(i+1)/2 ∧ i ≤ n}  ✓ (0 = 0, 0 ≤ n)
  2. {INV ∧ i < n} body {INV}                      ✓ (arithmetic)
  3. {INV ∧ i ≥ n} ⟹ {s = n(n+1)/2}              ✓ (i = n)
```

**Compression:**
- Code: 6 lines, correctness unclear
- Hoare: Invariant captures the "why." Proof obligations verify correctness.

---

### Example 3: Swap

**Code:**
```python
# Swap x and y
temp = x
x = y
y = temp
```

**Hoare Logic:**
```
{x = a ∧ y = b}
  temp := x;
{x = a ∧ y = b ∧ temp = a}
  x := y;
{x = b ∧ y = b ∧ temp = a}
  y := temp
{x = b ∧ y = a}

Conclusion: swap is correct.
```

**Compression:**
- Code: 3 statements, correctness "obvious" but not proven
- Hoare: Each intermediate state explicit. Proof is constructive.

---

## 8. Separation Logic

**Core Idea:** Extend Hoare logic to reason about heap/pointers with "separating conjunction."

**Notation:** P * Q means "P and Q hold on disjoint memory regions"

### Example 1: Linked List Node Creation

**Code (C-like):**
```c
Node* create_node(int val) {
    Node* n = malloc(sizeof(Node));
    n->value = val;
    n->next = NULL;
    return n;
}
```

**Separation Logic:**
```
{emp}                               -- empty heap
  n := alloc(2);
{n ↦ _, _}                          -- n points to 2 uninitialized cells
  [n] := val;
{n ↦ val, _}
  [n + 1] := NULL;
{n ↦ val, NULL}                     -- n is a proper node
{∃n. n ↦ val, NULL}
```

**Compression:**
- Code: malloc call, pointer dereferencing, multiple assignments
- SepLog: Heap shape explicit. `↦` shows points-to relation.

---

### Example 2: List Append

**Code (C-like):**
```c
void append(List** head, int val) {
    Node* new = create_node(val);
    if (*head == NULL) {
        *head = new;
    } else {
        Node* curr = *head;
        while (curr->next != NULL) {
            curr = curr->next;
        }
        curr->next = new;
    }
}
```

**Separation Logic:**
```
{list(head, xs) * list_node(new, v, NULL)}
  append(head, new)
{list(head, xs ++ [v])}

where list is defined inductively:
  list(p, [])     ≡ p = NULL ∧ emp
  list(p, x::xs)  ≡ ∃q. p ↦ x, q * list(q, xs)
```

**Compression:**
- Code: ~15 lines, pointer manipulation, null checks, traversal
- SepLog: One triple. `list` predicate abstracts entire shape. `*` ensures no aliasing.

---

### Example 3: Safe Deallocation

**Code (C-like):**
```c
void free_list(Node* head) {
    while (head != NULL) {
        Node* next = head->next;
        free(head);
        head = next;
    }
}
```

**Separation Logic:**
```
{list(head, xs)}
  free_list(head)
{emp}

Loop invariant: {list(head, ys) ∧ ys is suffix of xs}

Frame rule application:
  {list(h, xs)} free_list(h) {emp}
  ─────────────────────────────────────────
  {list(h, xs) * R} free_list(h) {emp * R}
```

**Compression:**
- Code: Loop, temporary variable, free calls
- SepLog: Proves no memory leaks, no use-after-free, no double-free. Frame rule: untouched memory stays untouched.

---

# PART III: TYPE THEORY AND LOGIC

---

## 9. Type Systems

**Core Idea:** Classify expressions by "what kind of thing" they compute. Prevent errors statically.

**Notation:** Γ ⊢ e : τ — "In context Γ, expression e has type τ"

### Example 1: Function Typing

**Code (Python with type hints):**
```python
def add(x: int, y: int) -> int:
    return x + y

result: int = add(2, 3)
```

**Type Derivation:**
```
Γ = {x: int, y: int}

    Γ ⊢ x : int    Γ ⊢ y : int
    ────────────────────────────  T-ADD
         Γ ⊢ x + y : int
──────────────────────────────────────────  T-ABS
∅ ⊢ (λx:int. λy:int. x + y) : int → int → int

∅ ⊢ add : int → int → int    ∅ ⊢ 2 : int    ∅ ⊢ 3 : int
───────────────────────────────────────────────────────────  T-APP
                  ∅ ⊢ add 2 3 : int
```

**Compression:**
- Code: Type annotations scattered, checking implicit
- Derivation: Shows WHY the program is well-typed. Tree structure = proof.

---

### Example 2: Polymorphism

**Code (Haskell-like):**
```haskell
id :: forall a. a -> a
id x = x

idInt :: Int -> Int
idInt = id
```

**Type System:**
```
              x : α ⊢ x : α
         ─────────────────────────  T-ABS
         ⊢ λx. x : α → α
    ──────────────────────────────────  T-GEN
    ⊢ λx. x : ∀α. α → α

⊢ id : ∀α. α → α
─────────────────────────  T-INST [α := Int]
⊢ id : Int → Int
```

**Compression:**
- Code: One function works for all types
- Type System: `∀α` explicitly quantifies. Instantiation makes it concrete.

---

### Example 3: Maybe/Option Type

**Code (Haskell-like):**
```haskell
safeDivide :: Int -> Int -> Maybe Int
safeDivide x 0 = Nothing
safeDivide x y = Just (x `div` y)

useResult :: Maybe Int -> Int
useResult Nothing  = 0
useResult (Just n) = n
```

**Type System:**
```
data Maybe α = Nothing | Just α

Pattern matching exhaustiveness:
  Nothing : Maybe α
  Just n  : Maybe α  (if n : α)
  
  Case analysis on Maybe α must handle both constructors.

safeDivide : Int → Int → Maybe Int
useResult  : Maybe Int → Int

Composition:
  useResult ∘ safeDivide 10 : Int → Int
```

**Compression:**
- Code: Pattern matching, two constructors, two functions
- Type System: Maybe encodes "might fail" in the type. Compiler enforces handling both cases.

---

---

## 9.5 Refinement Types, Dependent Types, and Effect Systems (what basic typing leaves out)

Basic types (like `int`, `bool`) classify *kinds of values*. Often you want richer, machine-checkable specifications:

### Refinement types (types + predicates)
Examples:
- `x : Int { x ≥ 0 }`  (non-negative integers)
- `s : String { len(s) > 0 }` (non-empty strings)

These are checked by discharging logical obligations (often with SMT).

### Dependent types (types can depend on values)
Example:
- `Vec A n` = vectors of `A` of length `n`  
  so concatenation has type `Vec A n → Vec A m → Vec A (n+m)`.

### Effect systems (track “what a function may do”)
Examples of effects:
- may throw, may allocate, may mutate, may do IO, may block, may run async

Effect tracking makes invisible behavior explicit in the interface, enabling stronger reasoning and optimizations.

**Compression:**  
- Refinements/dependent types compress many runtime checks into compile-time obligations.  
- Effect systems compress informal “this has side effects” documentation into machine-checkable types.



## 10. Curry-Howard Correspondence

**Core Idea:** Types are propositions, programs are proofs. Logic and computation unified.

### Example 1: Implication = Function

**Logic (Natural Deduction):**
```
A → B means: "Given a proof of A, I can produce a proof of B"

    [A]¹
     ⋮
     B
   ─────── →I¹
   A → B
```

**Type Theory:**
```
If I have a term of type A, I can produce a term of type B.

    x : A ⊢ e : B
   ────────────────  λ-intro
   ⊢ λx.e : A → B

Program: λx.e
Proof: Assume A, derive B, conclude A → B
```

**Compression:**
- Logic: 5 lines of proof rules
- Programs: Functions ARE implication proofs. Same structure.

---

### Example 2: Conjunction = Product Type

**Logic:**
```
A ∧ B means: "I have a proof of A and a proof of B"

   A    B
  ──────── ∧I        A ∧ B          A ∧ B
   A ∧ B            ────── ∧E₁     ────── ∧E₂
                      A              B
```

**Type Theory:**
```
A × B (pair type)

   e₁ : A    e₂ : B
  ───────────────────  pair         (e₁, e₂) : A × B
   (e₁, e₂) : A × B                ─────────────── fst
                                        e₁ : A

Program: Pairs. fst/snd projections.
Proof: Conjunction intro/elim.
```

**Compression:**
- Logic: Conjunction rules
- Types: Tuple constructor = ∧I, projections = ∧E. Same thing!

---

### Example 3: Disjunction = Sum Type

**Logic:**
```
A ∨ B means: "I have a proof of A or a proof of B"

    A               B               A ∨ B   [A]¹→C   [B]²→C
  ────── ∨I₁      ────── ∨I₂       ───────────────────────── ∨E
   A ∨ B           A ∨ B                      C
```

**Type Theory:**
```
A + B (sum type / Either)

   e : A                e : B
  ──────── inl         ──────── inr
  inl e : A + B        inr e : A + B

Pattern match:
  case x of
    inl a → f(a)    -- A → C
    inr b → g(b)    -- B → C
  : C

Program: Either type, case analysis.
Proof: Disjunction elim = case split.
```

**Compression:**
- Logic: Three proof rules
- Types: Sum types. Pattern matching IS proof by cases.

---

## 11. Category Theory for Programming

**Core Idea:** Abstract over structure-preserving transformations. Functors, natural transformations, monads.

### Example 1: Functor (map)

**Code (Haskell):**
```haskell
fmap :: (a -> b) -> [a] -> [b]
fmap f []     = []
fmap f (x:xs) = f x : fmap f xs

fmap :: (a -> b) -> Maybe a -> Maybe b
fmap f Nothing  = Nothing
fmap f (Just x) = Just (f x)
```

**Category Theory:**
```
Functor F : C → D

- Maps objects: F(A) for each object A in C
- Maps morphisms: F(f) : F(A) → F(B) for each f : A → B

Laws:
  F(id_A) = id_{F(A)}                    -- preserves identity
  F(g ∘ f) = F(g) ∘ F(f)                 -- preserves composition

List functor:
  List(A) = type of lists of A
  List(f) = map f                        -- applies f to each element

Maybe functor:
  Maybe(A) = Nothing | Just A
  Maybe(f) = fmap f
```

**Compression:**
- Code: Separate implementations for each type
- Category: One concept "Functor" captures all. Laws guarantee uniform behavior.

---

### Example 2: Monad (sequencing with effects)

**Code (Haskell):**
```haskell
-- Maybe monad for partial computation
safeSqrt :: Float -> Maybe Float
safeSqrt x = if x >= 0 then Just (sqrt x) else Nothing

safeRecip :: Float -> Maybe Float
safeRecip x = if x /= 0 then Just (1/x) else Nothing

computation :: Float -> Maybe Float
computation x = safeSqrt x >>= safeRecip
-- Nothing if sqrt fails or result is 0
```

**Category Theory:**
```
Monad M on category C:

- Functor M : C → C
- Natural transformation η : Id → M (return/unit)
- Natural transformation μ : M∘M → M (join/flatten)

Laws:
  μ ∘ M(μ) = μ ∘ μ_M                    -- associativity
  μ ∘ M(η) = μ ∘ η_M = id              -- unit laws

For Maybe:
  η(x) = Just x
  μ(Just (Just x)) = Just x
  μ(Just Nothing)  = Nothing
  μ(Nothing)       = Nothing

Kleisli composition (>>=):
  f >=> g = μ ∘ M(g) ∘ f
```

**Compression:**
- Code: Error handling threaded manually, or using >>= operator
- Category: One structure "Monad" captures sequencing effects. Laws ensure consistency.

---

### Example 3: Natural Transformation (uniform conversion)

**Code:**
```haskell
-- Convert Maybe to List
maybeToList :: Maybe a -> [a]
maybeToList Nothing  = []
maybeToList (Just x) = [x]

-- Works for ANY type a, uniformly
```

**Category Theory:**
```
Natural Transformation α : F ⇒ G

For each object A: α_A : F(A) → G(A)

Naturality condition (commuting square):
  For any f : A → B:
  
      F(A) ──α_A──▶ G(A)
       │             │
   F(f)│             │G(f)
       ▼             ▼
      F(B) ──α_B──▶ G(B)
  
  G(f) ∘ α_A = α_B ∘ F(f)

maybeToList is natural:
  map f (maybeToList m) = maybeToList (fmap f m)
```

**Compression:**
- Code: One function that happens to work uniformly
- Category: "Natural" means structure-preserving. Diagram commutes = no information lost in translation.

---

# PART IV: CONCURRENCY AND PROCESS ALGEBRAS

---

## 12. Process Algebra (CSP / CCS / π-calculus)

**Core Idea:** Concurrent processes as algebraic terms. Composition, synchronization as operators.

**Notation (CSP):** P = a → Q | P □ Q | P ∥ Q | P \ a | STOP

### Example 1: Producer-Consumer

**Code (Python with threading):**
```python
import threading, queue

buffer = queue.Queue(maxsize=1)

def producer():
    while True:
        item = produce_item()
        buffer.put(item)  # blocks if full

def consumer():
    while True:
        item = buffer.get()  # blocks if empty
        consume_item(item)

threading.Thread(target=producer).start()
threading.Thread(target=consumer).start()
```

**CSP:**
```
PRODUCER = produce → put → PRODUCER
CONSUMER = get → consume → CONSUMER
BUFFER_0 = put → BUFFER_1                -- empty buffer
BUFFER_1 = get → BUFFER_0                -- full buffer

SYSTEM = (PRODUCER ∥ BUFFER_0 ∥ CONSUMER) \ {put, get}

where {put, get} are internal synchronizations.
```

**Compression:**
- Code: Threading library, queue object, method calls, infinite loops
- CSP: 4 equations. The structure IS the behavior. No hidden state.

---

### Example 2: Mutual Exclusion (Lock)

**Code (Python):**
```python
import threading

lock = threading.Lock()

def critical_section_1():
    lock.acquire()
    # critical work
    lock.release()

def critical_section_2():
    lock.acquire()
    # critical work
    lock.release()
```

**CSP:**
```
-- Important modeling note:
-- In CSP, events with the same name synchronize across *all* parallel components that can perform them.
-- If PROC1 and PROC2 both offer an event called 'acquire', they could synchronize *together* with LOCK on a single acquire,
-- which is not the intended “only one acquires” behavior.
--
-- A common fix is to index the lock events:

LOCK =
    acquire1 → release1 → LOCK
  □ acquire2 → release2 → LOCK

PROC1 = acquire1 → cs1 → release1 → PROC1
PROC2 = acquire2 → cs2 → release2 → PROC2

SYSTEM = (PROC1 ∥ PROC2 ∥ LOCK) \ {acquire1, release1, acquire2, release2}

Mutual exclusion property (safety):
  □ ¬(in_cs1 ∧ in_cs2)     -- never both in critical section
```

**Compression:**
- Code: Lock object, acquire/release methods, implicit semantics
- CSP: Lock is just a process! Synchronization = event matching. Property checkable.

---

### Example 3: Alternating Bit Protocol

**Code (pseudo):**
```python
class Sender:
    def __init__(self):
        self.bit = 0
    
    def send(self, msg):
        while True:
            transmit(msg, self.bit)
            ack = wait_for_ack()
            if ack == self.bit:
                self.bit = 1 - self.bit
                return

class Receiver:
    def __init__(self):
        self.expected = 0
    
    def receive(self):
        while True:
            msg, bit = wait_for_msg()
            if bit == self.expected:
                self.expected = 1 - self.expected
                send_ack(bit)
                return msg
            else:
                send_ack(1 - self.expected)
```

**CSP:**
```
SENDER(b) = send.b → (ack.b → SENDER(1-b) 
                     □ timeout → SENDER(b))

RECEIVER(b) = receive.b → ack.b → deliver → RECEIVER(1-b)
            □ receive.(1-b) → ack.(1-b) → RECEIVER(b)

CHANNEL_SR = send?x → (deliver!x → CHANNEL_SR □ lose → CHANNEL_SR)
CHANNEL_RS = ack?x → (ack!x → CHANNEL_RS □ lose → CHANNEL_RS)

SYSTEM = (SENDER(0) ∥ CHANNEL_SR ∥ CHANNEL_RS ∥ RECEIVER(0))
```

**Compression:**
- Code: Two classes, state variables, loops, conditionals
- CSP: Protocol structure visible. Bit alternation explicit. Lossy channel modeled.

---

---

## 12.5 Behavioral Equivalence (Trace Equivalence, Bisimulation, Refinement)

When you write a protocol/process model, you often want to say:

> “My implementation behaves like this specification.”

Two common observational notions:

### Trace equivalence
Two systems are trace-equivalent if they generate the same set of observable event sequences (traces).

### Bisimulation
A stronger, step-by-step notion: each action of one system can be matched by the other (and vice versa), often up to hiding/internal τ-steps.

**Compression:**  
Instead of comparing code line-by-line, you compare **observable behavior** under an explicitly chosen notion of observation.



## 13. Petri Nets

**Core Idea:** Concurrent systems as bipartite graphs. Places (circles) hold tokens, transitions (bars) fire.

**Notation:** (P, T, F, M₀) — places, transitions, flow, initial marking

### Example 1: Mutual Exclusion

**Code:** (same as before)

**Petri Net:**
```
            ┌─────────┐
            │ idle₁   │ ●  (1 token)
            └────┬────┘
                 │
            ┌────▼────┐
            │  enter₁ │──────┐
            └────┬────┘      │
                 │           │
            ┌────▼────┐  ┌───▼───┐
            │  cs₁    │  │ mutex │ ●  (1 token = available)
            └────┬────┘  └───┬───┘
                 │           │
            ┌────▼────┐      │
            │  exit₁  │◀─────┘
            └────┬────┘
                 │
            ┌────▼────┐
            │ idle₁   │
            └─────────┘
            
(Symmetric structure for process 2)
```

**Compression:**
- Code: Lock object, hidden implementation
- Petri Net: Visual. One token in `mutex` = mutual exclusion. Can't fire both enters simultaneously.

---

### Example 2: Producer-Consumer with Buffer

**Petri Net:**
```
                    PRODUCER                BUFFER                  CONSUMER
                    
                  ┌─────────┐           ┌─────────────┐           ┌─────────┐
  ready_to_prod ● │         │           │   empty(1)  │ ●       │         │ ● ready_to_cons
                  │         │           └──────┬──────┘           │         │
                  └────┬────┘                  │                  └────┬────┘
                       │                       │                       │
                  ┌────▼────┐           ┌──────▼──────┐           ┌────▼────┐
                  │ produce │───────────▶│     put     │           │   get   │
                  └────┬────┘           └──────┬──────┘           └────┬────┘
                       │                       │                       │
                  ┌────▼────┐           ┌──────▼──────┐           ┌────▼────┐
                  │ ready.. │           │  full(0)    │───────────▶│ consume │
                  └─────────┘           └─────────────┘           └────┬────┘
                                                                       │
                                                                  ┌────▼────┐
                                                                  │ ready.. │
                                                                  └─────────┘
```

**Compression:**
- Tokens in `empty` = buffer capacity remaining
- Tokens in `full` = items in buffer  
- `put` fires only if empty > 0, `get` fires only if full > 0
- No queue data structure—token counts ARE the buffer state.

---

### Example 3: Dining Philosophers (deadlock visible)

**Petri Net:**
```
         fork₁ ●                     fork₂ ●
           │                           │
     ┌─────┴─────┐               ┌─────┴─────┐
     │           │               │           │
     ▼           ▼               ▼           ▼
  ┌─────┐     ┌─────┐         ┌─────┐     ┌─────┐
  │ T₁  │     │ T₂  │         │ T₃  │     │ T₄  │
  │pick │     │pick │         │pick │     │pick │
  │left │     │right│         │left │     │right│
  └──┬──┘     └──┬──┘         └──┬──┘     └──┬──┘
     │           │               │           │
     ▼           ▼               ▼           ▼
  ┌─────┐     ┌─────┐         ┌─────┐     ┌─────┐
  │eat₁ │     │eat₂ │         │eat₁ │     │eat₂ │
  └─────┘     └─────┘         └─────┘     └─────┘

Deadlock: All philosophers pick left fork → no right fork available → stuck.
Visible in net: reachable marking with all forks taken, no eat enabled.
```

**Compression:**
- Deadlock is a structural property of the net.
- Model checking: is there a reachable marking with no enabled transitions?

---

## 14. Temporal Logic (LTL / CTL)

**Core Idea:** Specify properties about time—what must/may eventually/always happen.

**Notation:**
- LTL: □ (always), ◇ (eventually), ○ (next), U (until)
- CTL: A (all paths), E (exists path), combined with above

### Example 1: Mutual Exclusion Property

**Code Property (informal):**
```
"Processes p1 and p2 are never simultaneously in their critical sections"
```

**LTL:**
```
□ ¬(in_cs₁ ∧ in_cs₂)

"Always, it's not the case that both are in critical section"
```

**CTL:**
```
AG ¬(in_cs₁ ∧ in_cs₂)

"For All paths, Globally, not both in CS"
```

**Compression:**
- Code: Must inspect all interleavings manually
- Temporal Logic: One formula. Model checker verifies exhaustively.

---

### Example 2: Liveness (Response Property)

**Code Property (informal):**
```
"Every request is eventually granted"
```

**LTL:**
```
□ (request → ◇ grant)

"Always, if request then eventually grant"
```

**CTL:**
```
AG (request → AF grant)

"All paths: request implies All Futures eventually grant"
```

**Compression:**
- Captures infinite behavior in finite formula
- Model checker explores all paths automatically.

---

### Example 3: Fairness

**Code Property (informal):**
```
"If process p is enabled infinitely often, it eventually runs"
```

**LTL with fairness:**
```
Weak fairness (justice):
  (◇□ enabled(p)) → (□◇ runs(p))
  -- if p is continuously enabled from some point on, then p runs infinitely often

Strong fairness (compassion):
  (□◇ enabled(p)) → (□◇ runs(p))
  -- if p is enabled infinitely often, then p runs infinitely often
```

**Compression:**
- Fairness is a scheduling assumption
- Makes liveness provable in presence of non-determinism

---

# PART V: ABSTRACT INTERPRETATION & VERIFICATION

---

## 15. Abstract Interpretation

**Core Idea:** Sound approximation via Galois connections. Trade precision for decidability.

**Notation:** (C, α, γ, A) — concrete domain, abstraction, concretization, abstract domain

### Example 1: Sign Analysis

**Code:**
```python
x = input()      # unknown
if x > 0:
    y = x * 2    # y is positive
else:
    y = x        # y is ≤ 0
z = y + 1        # what sign is z?
```

**Abstract Interpretation (Sign Domain):**
```
Abstract Domain: {⊥, -, 0, +, ⊤}

Lattice:       ⊤           (any sign)
             / | \
            -  0  +
             \ | /
               ⊥           (unreachable)

Abstract Operations:
  + ⊕ + = +
  - ⊕ + = ⊤       (could be anything)
  + ⊕ 1 = +
  0 ⊕ 1 = +
  - ⊕ 1 = ⊤

Analysis:
  x = ⊤ (unknown)
  if x > 0: y = + (positive)
  else:     y = ⊤ (unknown ≤ 0 ⊔ unknown = ⊤, actually {-, 0})
  merge: y = ⊤
  z = y + 1 = ⊤ ⊕ + = ⊤
```

**Compression:**
- Code: Runtime values, conditional execution
- Abstract: Signs compress ℤ to 5 values. Sound: if analysis says +, runtime is > 0.

---

### Example 2: Interval Analysis

**Code:**
```python
x = 0
while x < 100:
    x = x + 1
# What is x here?
```

**Abstract Interpretation (Interval Domain):**
```
Abstract Domain: Intervals [l, u] ⊆ ℤ

Widening (to ensure termination):
  [a, b] ∇ [c, d] = [a < c ? -∞ : a, b > d ? +∞ : b]

Analysis:
  x = [0, 0]
  Iteration 1: x = [0, 0], guard true, x' = [1, 1]
  Iteration 2: x = [0, 1], guard true, x' = [1, 2]
  ...
  After widening: x = [0, +∞]
  Narrow with guard ¬(x < 100): x = [100, +∞]
  With more precision: x = [100, 100]
```

**Compression:**
- Code: 100 iterations at runtime
- Abstract: Fixed point computation. Infinite loop abstracted to finite computation.

---

### Example 3: Pointer Alias Analysis

**Code:**
```c
int *p, *q;
int x, y;
p = &x;
if (condition) {
    q = &x;
} else {
    q = &y;
}
// Does *p alias *q?
```

**Abstract Interpretation (Points-To Domain):**
```
Abstract Domain: Var → ℘(Var)   (set of possible pointees)

Analysis:
  p ↦ {x}           -- p definitely points to x
  q ↦ {x, y}        -- q may point to x or y

May-alias(p, q) = pts(p) ∩ pts(q) ≠ ∅
                = {x} ∩ {x, y} = {x} ≠ ∅
                = true

Must-alias(p, q) = pts(p) = pts(q) ∧ |pts(p)| = 1
                 = false (q has 2 possibilities)
```

**Compression:**
- Code: Runtime pointer values, conditional branching
- Abstract: Sets of possible pointees. Over-approximation guarantees soundness.

---

## 16. Model Checking

**Core Idea:** Exhaustively verify temporal properties on finite-state models.

### Example 1: Verifying Mutual Exclusion

**System Model (Kripke Structure):**
```
States: {(n1,n2), (t1,n2), (n1,t2), (c1,n2), (n1,c2), (t1,t2), ...}
  where n=non-critical, t=trying, c=critical

Transitions:
  (n1, n2) → (t1, n2)     -- p1 requests
  (t1, n2) → (c1, n2)     -- p1 enters (if mutex free)
  (c1, n2) → (n1, n2)     -- p1 exits
  ...

Initial: (n1, n2)
```

**Property:**
```
φ = AG ¬(c1 ∧ c2)        -- never both critical
```

**Model Checking:**
```
1. Build state graph (finite!)
2. Search for state satisfying (c1 ∧ c2)
3. If found → counterexample path
   If not found → property verified

Result: No state has both c1 and c2 → VERIFIED
```

**Compression:**
- Code: Must reason about all interleavings mentally
- Model Checking: Push-button verification. Exhaustive, automatic.

---

### Example 2: Deadlock Detection

**System:**
```
PHIL(i) = think → pickup(left[i]) → pickup(right[i]) → 
          eat → putdown(left[i]) → putdown(right[i]) → PHIL(i)
```

**Property:**
```
φ = AG EX true           -- always some transition possible
  = "no deadlock"

Negation: EF ¬EX true    -- reachable deadlock state (deadlock ≡ ¬EX true)
```

**Model Checking:**
```
State space exploration finds:
  All philosophers holding left fork → no right fork available
  → No enabled transitions
  → Deadlock!

Counterexample trace:
  (all thinking) → phil1 picks left → phil2 picks left → 
  phil3 picks left → phil4 picks left → phil5 picks left → DEADLOCK
```

**Compression:**
- Tool finds the bug, provides witness trace.

---

### Example 3: Termination

**Program:**
```python
while x != y:
    if x > y:
        x = x - y
    else:
        y = y - x
```

**Model (with bounded integers):**
```
States: (x, y) where 0 < x, y ≤ MAX
Transitions per loop body

Property: AF (x = y)     -- eventually terminates with gcd
```

**Model Checking:**
```
For bounded MAX:
  All paths eventually reach x = y
  → Termination verified (for bounded domain)

For unbounded: need well-founded relation
  Variant: x + y strictly decreases
  → Termination proved
```

**Compression:**
- Termination proof automated for finite domains
- Variant annotation reduces to finite check

---

---

## 16.5 SAT/SMT Solving and Symbolic Execution (common verification engines)

Many modern verification workflows reduce program questions to **constraint solving**:

### SAT (Boolean satisfiability)
- Decide if a propositional formula is satisfiable.
- Backbone of bounded model checking, test generation, combinatorial verification.

### SMT (Satisfiability Modulo Theories)
- SAT + background theories (integers, bitvectors, arrays, reals, uninterpreted functions…).
- Lets tools reason about arithmetic, memory models, and program paths symbolically.

### Symbolic Execution (paths → constraints)
**Idea:** execute with symbols instead of concrete inputs.
- each branch adds a path constraint
- an SMT solver finds inputs that satisfy constraints (bug) or proves path infeasible

**Compression:**  
- Concrete execution explores one input at a time  
- Symbolic execution summarizes *many* inputs per path as a single formula



# PART VI: DATA ABSTRACTION

---

## 17. Abstract Data Types (ADTs)

**Core Idea:** Data = signature + axioms. Hide representation.

### Example 1: Stack

**Code (Python):**
```python
class Stack:
    def __init__(self):
        self._data = []
    
    def push(self, x):
        self._data.append(x)
    
    def pop(self):
        return self._data.pop()
    
    def is_empty(self):
        return len(self._data) == 0
```

**ADT Specification:**
```
ADT Stack[T]

Signature:
  empty    : Stack[T]
  push     : T × Stack[T] → Stack[T]
  pop      : Stack[T] ⇀ T × Stack[T]    (partial: undefined on empty)
  is_empty : Stack[T] → Bool

Axioms:
  is_empty(empty) = true
  is_empty(push(x, s)) = false
  pop(push(x, s)) = (x, s)
  
  -- pop(empty) is undefined (precondition violation)
```

**Compression:**
- Code: Implementation details (list), methods
- ADT: Just operations and laws. ANY implementation satisfying axioms is valid.

---

### Example 2: Queue

**ADT Specification:**
```
ADT Queue[T]

Signature:
  empty   : Queue[T]
  enqueue : T × Queue[T] → Queue[T]
  dequeue : Queue[T] ⇀ T × Queue[T]
  front   : Queue[T] ⇀ T

Axioms:
  dequeue(enqueue(x, empty)) = (x, empty)
  dequeue(enqueue(x, enqueue(y, q))) = 
    let (v, q') = dequeue(enqueue(y, q)) in (v, enqueue(x, q'))
  front(q) = fst(dequeue(q))

Essence: FIFO ordering captured algebraically.
```

**Compression:**
- Any implementation (circular buffer, two stacks, linked list) satisfies same axioms.

---

### Example 3: Map/Dictionary

**ADT Specification:**
```
ADT Map[K, V]

Signature:
  empty  : Map[K, V]
  put    : K × V × Map[K, V] → Map[K, V]
  get    : K × Map[K, V] ⇀ V
  remove : K × Map[K, V] → Map[K, V]

Axioms:
  get(k, empty) = undefined
  get(k, put(k, v, m)) = v
  get(k1, put(k2, v, m)) = get(k1, m)     when k1 ≠ k2
  remove(k, empty) = empty
  remove(k, put(k, v, m)) = remove(k, m)
  remove(k1, put(k2, v, m)) = put(k2, v, remove(k1, m))  when k1 ≠ k2
```

**Compression:**
- Hash table, BST, trie—all implement same ADT with different performance.
- Correctness = satisfies axioms.

---

## 18. Relational Algebra (Database Theory)

**Core Idea:** Data as mathematical relations. Query = algebraic expression.

### Example 1: Selection and Projection

**Code (SQL):**
```sql
SELECT name, salary 
FROM employees 
WHERE department = 'Engineering';
```

**Relational Algebra:**
```
π_{name, salary}(σ_{department='Engineering'}(employees))

where:
  σ_p(R) = {t ∈ R | p(t)}              -- selection
  π_A(R) = {t[A] | t ∈ R}              -- projection
```

**Compression:**
- SQL: Declarative but verbose
- RA: Compact algebraic expression. Optimizer transforms to equivalent forms.

---

### Example 2: Join

**Code (SQL):**
```sql
SELECT e.name, d.dept_name
FROM employees e
JOIN departments d ON e.dept_id = d.id;
```

**Relational Algebra:**
```
π_{name, dept_name}(employees ⋈_{dept_id=id} departments)

where:
  R ⋈_p S = {t ∪ s | t ∈ R, s ∈ S, p(t, s)}  -- theta join
  R ⋈ S = R ⋈_{common attrs} S                 -- natural join
```

**Compression:**
- Cartesian product + selection + projection all in one operator.
- Algebraic laws enable query optimization: (R ⋈ S) ⋈ T = R ⋈ (S ⋈ T)

---

### Example 3: Aggregation

**Code (SQL):**
```sql
SELECT department, AVG(salary) as avg_sal
FROM employees
GROUP BY department
HAVING AVG(salary) > 50000;
```

**Extended Relational Algebra:**
```
σ_{avg_sal>50000}(γ_{department, AVG(salary)→avg_sal}(employees))

where:
  γ_{G, F(A)→B}(R) = group by G, apply aggregate F to A, name result B
```

**Compression:**
- Grouping + aggregation + filtering in algebraic form
- Enables reasoning about equivalences, optimization

---

# PART VII: THE LIMITS OF ABSTRACTION

---

## 19. Fundamental Limits

### Rice's Theorem
```
ANY non-trivial semantic property of programs is undecidable.

"Does this program halt?" - Undecidable
"Does this program print 'hello'?" - Undecidable  
"Is this program equivalent to that program?" - Undecidable

Implication: Perfect analysis is impossible. All useful abstractions approximate.
```

### Gödel's Incompleteness
```
Any sufficiently powerful formal system cannot prove all truths about itself.

Implication: There exist true properties of programs that cannot be proven 
within any fixed proof system. Meta-reasoning has limits.
```

### The Abstraction-Precision Tradeoff
```
Given by Abstract Interpretation theory:

                    Precision
                        ▲
                        │
              Concrete  │ ●  (exact but undecidable)
                        │
                        │
         Abstract 1     │    ●  (decidable but imprecise)
                        │
         Abstract 2     │       ●  (faster but less precise)
                        │
                        └──────────────────────▶ Computability
                        
For non-trivial semantic properties over Turin

### State Explosion (the practical limit)
```
Even when a model is finite-state, the number of states can grow exponentially
with concurrency, data ranges, and interleavings.
```

Mitigations used in practice:
- abstraction + refinement (e.g., CEGAR)
- partial-order reduction (reduce equivalent interleavings)
- symbolic model checking (BDDs) and SAT-based bounded model checking (BMC)
- compositional / assume-guarantee reasoning

g-complete languages: you can’t have an analysis that is simultaneously **sound**, **complete**, and **decidable/terminating** (Rice’s theorem drives this).
```

### Full Abstraction Problem
```
Does semantics distinguish exactly what language distinguishes?

PCF (simply-typed lambda calculus + recursion):
  - Denotational semantics (Scott domains): Not fully abstract
  - Game semantics: Fully abstract

Implication: The "right" abstraction depends on what you want to observe.
```

---

# APPENDIX: Quick Reference Card

```
╔═══════════════════════════════════════════════════════════════════════════════╗
║                    ABSTRACTION QUICK REFERENCE                                ║
╠═══════════════════════════════════════════════════════════════════════════════╣
║ ABSTRACTION          │ KEY INSIGHT                │ NOTATION                  ║
╠══════════════════════╪════════════════════════════╪═══════════════════════════╣
║ Lambda Calculus      │ Everything is a function   │ λx.e, (f x)               ║
║ Turing Machine       │ Mechanical state changes   │ δ(q,a)=(q',b,D)           ║
║ FSM                  │ Modes + transitions        │ (Q, Σ, δ, q₀, F)          ║
║ PDA / CFG             │ Stack enables nesting      │ push/pop; S→...             ║
║ Primitive Recursion  │ Build from base ops        │ f = Pr[g, h]              ║
╠══════════════════════╪════════════════════════════╪═══════════════════════════╣
║ Denotational         │ Programs = math objects    │ ⟦P⟧ρ                      ║
║ Operational          │ Step-by-step reduction     │ ⟨e,σ⟩ → ⟨e',σ'⟩           ║
║ Hoare Logic          │ Pre/post contracts         │ {P} C {Q}                 ║
║ Separation Logic     │ Disjoint heap regions      │ P * Q                     ║
╠══════════════════════╪════════════════════════════╪═══════════════════════════╣
║ Type Systems         │ Classify by kind           │ Γ ⊢ e : τ                 ║
║ Curry-Howard         │ Proofs = programs          │ Types = propositions      ║
║ Category Theory      │ Structure preservation     │ Functor, Monad            ║
╠══════════════════════╪════════════════════════════╪═══════════════════════════╣
║ Process Algebra      │ Concurrent composition     │ P ∥ Q, P □ Q              ║
║ Petri Nets           │ Token flow                 │ Places, transitions       ║
║ Temporal Logic       │ Properties over time       │ □, ◇, U, AG, EF           ║
╠══════════════════════╪════════════════════════════╪═══════════════════════════╣
║ Abstract Interp.     │ Sound approximation        │ (C, α, γ, A)              ║
║ Model Checking       │ Exhaustive verification    │ M ⊨ φ                     ║
║ SAT/SMT + Symbolic Exec│ Constraints as semantics   │ sat/SMT, path constraints   ║
║ ADT                  │ Signature + axioms         │ ops + laws                ║
║ Relational Algebra   │ Data as relations          │ σ, π, ⋈, ∪                ║
╚══════════════════════╧════════════════════════════╧═══════════════════════════╝
```

---

*"The purpose of abstraction is not to be vague, but to create a new semantic level 
in which one can be absolutely precise."* — Edsger W. Dijkstra
