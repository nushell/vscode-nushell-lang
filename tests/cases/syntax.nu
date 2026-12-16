try { error make {msg: "boom"} } catch {|err| print $err.msg } finally { print done }
match $x { 1 | 2 => "small", $n if $n > 9 => "big", _ => "other" }
for i in [{a: 1}] { if $i.a == 1 { continue } }
"abc" not-starts-with "z" and 2024-01-01 older-than 2025-01-01T12:33
1 + 2 * 3 // 4 ** 5 mod 6 bit-shl 1
mut y = 0; $y += 1; mut $z = 2
let floats = [inf -inf nan NaN Infinity]
let units = [1µs 1μs 1sec 1SEC 1KB 1kib 1Mb]
let dates = [2025-03-29[America/New_York] 2025-01-01T12:33 2024-01-01T12:30:00.123+05:00]
let cells = [$rec.nested?.a $rec.NAME! $rec."quoted key" $lst.0 $ünï.x]
ls --all=true | where size > 1kb; "ff" | into int --radix=16
if $x.type == string { $"value: ($x.type) \(literal\)" }
^echo hi; echo hi; ansi red; cargo build e>| lines
let r = {name: "nu", "quoted key": 1, $"k(1)": 2}
def "nu-complete modes" [] { [fast slow] }
@example "add one" { add-one 1 } --result 2
@search-terms [add plus]
def add-one [
    x: int@[1 2 3]  # inline completion list
    --unit (-u): string@units = "b"
    --mode: string@"nu-complete modes"
    --level: int@$LEVELS
    --attrs(-@)
    ...rest: string
]: [int -> int, nothing -> int] { $x + 1 }
let pick = {|x: string@units, y: int@$LEVELS| $x }
2024-01-01T12:33 | into string
