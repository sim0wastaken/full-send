"""Count local app-owned child starts without reading messages or printing identifiers."""
import argparse
from collections import Counter
import datetime as dt
from pathlib import Path
import sqlite3

def family(model):
    for prefix, label in [('claude-opus-', 'Opus'), ('claude-fable-', 'Fable'),
                          ('claude-sonnet-', 'Sonnet'), ('claude-haiku-', 'Haiku'),
                          ('gpt-', 'GPT'), ('gemini-', 'Gemini')]:
        if model and model.startswith(prefix):
            return label
    return 'Other' if model else 'Unknown'

def counts(db, since, until):
    return db.execute("""
        SELECT s.thread_id, s.child_thread_id, s.status, json_extract(r.payload_json, '$.modelSelection.model')
        FROM orchestration_v2_projection_subagents AS s
        LEFT JOIN orchestration_v2_projection_runs AS r
          ON r.thread_id = s.child_thread_id AND r.ordinal = 1
        WHERE s.origin = 'app_owned' AND s.started_at >= ? AND s.started_at < ?
    """, (since, until))

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--db',type=Path,default=Path.home()/'.t3/userdata/statev2.sqlite')
    parser.add_argument('--days',type=int,default=14,choices=range(1,367),metavar='N')
    args=parser.parse_args()
    now=dt.datetime.now(dt.timezone.utc)
    def stamp(t):
        return t.isoformat(timespec='milliseconds').replace('+00:00','Z')
    if not args.db.is_file():
        parser.error('No local T3 database at that location.')
    rows=Counter()
    parents=Counter()
    children=set()
    unlinked=0
    try:
        db=sqlite3.connect(args.db.resolve().as_uri()+'?mode=ro',uri=True,timeout=2)
        try:
            db.execute('PRAGMA query_only=ON')
            for parent,child,status,model in counts(db,stamp(now-dt.timedelta(days=args.days)),stamp(now)):
                parents[parent]+=1
                if child:
                    children.add(child)
                else:
                    unlinked+=1
                outcome=status if status in ('completed','interrupted','cancelled','failed') else 'other'
                rows[family(model),outcome]+=1
        finally:
            db.close()
    except sqlite3.Error:
        parser.error('Local schema or read access unavailable. No data exported.')
    print(f'Last {args.days} days | {len(parents)} parent threads | {sum(rows.values())} delegation records')
    print('Most records from one parent:', max(parents.values(),default=0))
    print(len(children), 'distinct linked child threads |', unlinked, 'records without a child ID')
    for (model,outcome),n in sorted(rows.items()):
        print(f'{model:10} {outcome:13} {n}')
    print('Counts are records grouped by the first model selected on the linked child. A completed child is not a verified release.')

if __name__=='__main__':
    main()
