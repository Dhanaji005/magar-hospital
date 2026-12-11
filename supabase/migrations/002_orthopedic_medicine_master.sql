-- Orthopedic & Trauma Medicine Master Expansion
-- Run this in Supabase SQL Editor to upgrade `public.medicines` and seed verified Indian formulations.

alter table public.medicines
  add column if not exists brand_names text not null default '',
  add column if not exists route text not null default 'Oral',
  add column if not exists category text not null default 'General',
  add column if not exists requires_verification boolean not null default false,
  add column if not exists approval_status text not null default 'Approved';

alter table public.medicines
  drop constraint if exists medicines_form_check;

alter table public.medicines
  add constraint medicines_form_check
  check (form in (
    'Tablet', 'Capsule', 'Syrup', 'Injection', 'Infusion',
    'Gel', 'Cream', 'Ointment', 'Solution', 'Drops', 'Spray', 'Powder', 'Sachet'
  ));

alter table public.medicines
  drop constraint if exists medicines_approval_status_check;

alter table public.medicines
  add constraint medicines_approval_status_check
  check (approval_status in ('Pending', 'Approved', 'Rejected'));

-- Ensure any previously added medicines remain Approved
update public.medicines
set approval_status = 'Approved'
where approval_status is null or approval_status = '';

-- Prevent duplicate generic + strength + form entries
create unique index if not exists idx_medicines_unique_formulation
  on public.medicines (lower(trim(name)), lower(trim(strength)), lower(trim(form)));

-- Seed verified Indian Orthopedic & Trauma Medicine Catalog (starts as Pending for Doctor verification)
insert into public.medicines (
  id, name, brand_names, strength, form, route, category, requires_verification, approval_status
) values
  -- 1. Painkillers and Analgesics
  ('ortho-001', 'Paracetamol', 'Crocin, Dolo 650, Calpol', '500 mg', 'Tablet', 'Oral', 'Painkillers and Analgesics', false, 'Pending'),
  ('ortho-002', 'Paracetamol', 'Dolo 650, P-650', '650 mg', 'Tablet', 'Oral', 'Painkillers and Analgesics', false, 'Pending'),
  ('ortho-003', 'Paracetamol', 'Kabimol, Febrinil', '1000 mg / 100 mL', 'Infusion', 'IV', 'Painkillers and Analgesics', true, 'Pending'),
  ('ortho-004', 'Tramadol Hydrochloride', 'Contramal, Tramazac', '50 mg', 'Capsule', 'Oral', 'Painkillers and Analgesics', true, 'Pending'),
  ('ortho-005', 'Tramadol Hydrochloride', 'Contramal, Tramazac', '50 mg / mL (2 mL)', 'Injection', 'IV/IM', 'Painkillers and Analgesics', true, 'Pending'),
  ('ortho-006', 'Tramadol + Paracetamol', 'Ultracet, Proxyvon Plus', '37.5 mg + 325 mg', 'Tablet', 'Oral', 'Painkillers and Analgesics', true, 'Pending'),

  -- 2. Anti-inflammatory Medicines (NSAIDs)
  ('ortho-007', 'Aceclofenac + Paracetamol', 'Zerodol-P, Hifenac-P', '100 mg + 325 mg', 'Tablet', 'Oral', 'Anti-inflammatory Medicines (NSAIDs)', false, 'Pending'),
  ('ortho-008', 'Aceclofenac (SR)', 'Zerodol-CR, Hifenac-SR', '200 mg', 'Tablet', 'Oral', 'Anti-inflammatory Medicines (NSAIDs)', false, 'Pending'),
  ('ortho-009', 'Diclofenac Sodium', 'Voveran, Reactin', '50 mg', 'Tablet', 'Oral', 'Anti-inflammatory Medicines (NSAIDs)', false, 'Pending'),
  ('ortho-010', 'Diclofenac Sodium (SR)', 'Voveran SR', '100 mg', 'Tablet', 'Oral', 'Anti-inflammatory Medicines (NSAIDs)', false, 'Pending'),
  ('ortho-011', 'Diclofenac Sodium', 'Dynapar AQ, Voveran', '75 mg / 1 mL', 'Injection', 'IM/IV', 'Anti-inflammatory Medicines (NSAIDs)', true, 'Pending'),
  ('ortho-012', 'Diclofenac Diethylamine', 'Voveran Emulgel, Omnigel', '1.16% w/w', 'Gel', 'Topical', 'Anti-inflammatory Medicines (NSAIDs)', false, 'Pending'),
  ('ortho-013', 'Etoricoxib', 'Nucoxia, Etozox', '60 mg', 'Tablet', 'Oral', 'Anti-inflammatory Medicines (NSAIDs)', false, 'Pending'),
  ('ortho-014', 'Etoricoxib', 'Nucoxia, Etozox', '90 mg', 'Tablet', 'Oral', 'Anti-inflammatory Medicines (NSAIDs)', false, 'Pending'),
  ('ortho-015', 'Ketorolac Tromethamine', 'Ketorol DT, Tornac', '10 mg', 'Tablet', 'Oral', 'Anti-inflammatory Medicines (NSAIDs)', false, 'Pending'),
  ('ortho-016', 'Ketorolac Tromethamine', 'Ketorol', '30 mg / mL', 'Injection', 'IV/IM', 'Anti-inflammatory Medicines (NSAIDs)', true, 'Pending'),
  ('ortho-017', 'Ibuprofen', 'Brufen', '400 mg', 'Tablet', 'Oral', 'Anti-inflammatory Medicines (NSAIDs)', false, 'Pending'),

  -- 3. Muscle Relaxants
  ('ortho-018', 'Thiocolchicoside', 'Myoril, Thioquest', '4 mg', 'Capsule', 'Oral', 'Muscle Relaxants', false, 'Pending'),
  ('ortho-019', 'Thiocolchicoside', 'Myoril, Thioquest', '8 mg', 'Tablet', 'Oral', 'Muscle Relaxants', false, 'Pending'),
  ('ortho-020', 'Thiocolchicoside', 'Myoril', '4 mg / 2 mL', 'Injection', 'IM', 'Muscle Relaxants', true, 'Pending'),
  ('ortho-021', 'Aceclofenac + Paracetamol + Chlorzoxazone', 'Zerodol-MR, Hifenac-MR', '100 mg + 325 mg + 250 mg', 'Tablet', 'Oral', 'Muscle Relaxants', false, 'Pending'),
  ('ortho-022', 'Aceclofenac + Thiocolchicoside', 'Zerodol-TH, Hifenac-TH', '100 mg + 4 mg', 'Tablet', 'Oral', 'Muscle Relaxants', false, 'Pending'),
  ('ortho-023', 'Eperisone Hydrochloride', 'Myosone, Eperizone', '50 mg', 'Tablet', 'Oral', 'Muscle Relaxants', false, 'Pending'),
  ('ortho-024', 'Tizanidine', 'Sirdalud', '2 mg', 'Tablet', 'Oral', 'Muscle Relaxants', false, 'Pending'),

  -- 4. Calcium Supplements
  ('ortho-025', 'Calcium Carbonate + Vitamin D3', 'Shelcal 500, Gemcal', '500 mg + 250 IU', 'Tablet', 'Oral', 'Calcium Supplements', false, 'Pending'),
  ('ortho-026', 'Calcium Citrate Malate + Vitamin D3', 'Calcimax 500', '500 mg + 200 IU', 'Tablet', 'Oral', 'Calcium Supplements', false, 'Pending'),

  -- 5. Vitamin D3 and Bone Health Supplements
  ('ortho-027', 'Cholecalciferol (Vitamin D3)', 'Uprise-D3, Calcirol', '60,000 IU', 'Capsule', 'Oral', 'Vitamin D3 and Bone Health Supplements', false, 'Pending'),
  ('ortho-028', 'Cholecalciferol (Vitamin D3)', 'Calcirol Sachet', '60,000 IU / 1 g', 'Sachet', 'Oral', 'Vitamin D3 and Bone Health Supplements', false, 'Pending'),
  ('ortho-029', 'Cholecalciferol (Vitamin D3)', 'Arachitol', '6,00,000 IU / mL', 'Injection', 'IM', 'Vitamin D3 and Bone Health Supplements', true, 'Pending'),

  -- 6. Osteoporosis Medicines
  ('ortho-030', 'Alendronate Sodium', 'Alendos, Ossica', '70 mg', 'Tablet', 'Oral', 'Osteoporosis Medicines', false, 'Pending'),
  ('ortho-031', 'Zoledronic Acid', 'Aclasta, Zoldonat', '5 mg / 100 mL', 'Infusion', 'IV', 'Osteoporosis Medicines', true, 'Pending'),
  ('ortho-032', 'Teriparatide', 'Terifrac, Bonista, Zotide', '250 mcg / mL (3 mL Pen)', 'Injection', 'Subcutaneous', 'Osteoporosis Medicines', true, 'Pending'),

  -- 7. Antibiotics
  ('ortho-033', 'Amoxicillin + Clavulanic Acid', 'Augmentin 625, Clavam 625, Moxikind-CV', '500 mg + 125 mg', 'Tablet', 'Oral', 'Antibiotics', true, 'Pending'),
  ('ortho-034', 'Amoxicillin + Clavulanic Acid', 'Augmentin IV, Clavam IV', '1.2 g', 'Injection', 'IV', 'Antibiotics', true, 'Pending'),
  ('ortho-035', 'Cefuroxime Axetil', 'Ceftum, Zocef, Cefakind', '500 mg', 'Tablet', 'Oral', 'Antibiotics', true, 'Pending'),
  ('ortho-036', 'Cefuroxime Sodium', 'Zocef, Supacef', '1.5 g', 'Injection', 'IV', 'Antibiotics', true, 'Pending'),
  ('ortho-037', 'Ceftriaxone', 'Monocef, Taxim, Xone', '1 g', 'Injection', 'IV/IM', 'Antibiotics', true, 'Pending'),
  ('ortho-038', 'Ceftriaxone + Sulbactam', 'Monocef-SB, Suprazone', '1000 mg + 500 mg', 'Injection', 'IV/IM', 'Antibiotics', true, 'Pending'),
  ('ortho-039', 'Linezolid', 'Lizolid, Linospan, Linid', '600 mg', 'Tablet', 'Oral', 'Antibiotics', true, 'Pending'),
  ('ortho-040', 'Clindamycin', 'Dalacin C', '300 mg', 'Capsule', 'Oral', 'Antibiotics', true, 'Pending'),
  ('ortho-041', 'Clindamycin', 'Dalacin C', '600 mg / 4 mL', 'Injection', 'IV/IM', 'Antibiotics', true, 'Pending'),

  -- 8. Emergency and Injectable Medicines
  ('ortho-042', 'Tetanus Toxoid (Adsorbed)', 'Abhay-Tox, Serum TT', '0.5 mL (>= 40 IU)', 'Injection', 'IM', 'Emergency and Injectable Medicines', true, 'Pending'),
  ('ortho-043', 'Tranexamic Acid', 'Trapic, Trenaxa, Pause', '500 mg / 5 mL', 'Injection', 'IV', 'Emergency and Injectable Medicines', true, 'Pending'),
  ('ortho-044', 'Tranexamic Acid', 'Trapic, Pause', '500 mg', 'Tablet', 'Oral', 'Emergency and Injectable Medicines', true, 'Pending'),
  ('ortho-045', 'Ondansetron', 'Emeset, Ondem', '4 mg / 2 mL', 'Injection', 'IV/IM', 'Emergency and Injectable Medicines', true, 'Pending'),

  -- 9. Gastric Protection Medicines
  ('ortho-046', 'Pantoprazole', 'Pan 40, Pantocid', '40 mg', 'Tablet', 'Oral', 'Gastric Protection Medicines', false, 'Pending'),
  ('ortho-047', 'Pantoprazole', 'Pantocid IV, Pan IV', '40 mg', 'Injection', 'IV', 'Gastric Protection Medicines', true, 'Pending'),
  ('ortho-048', 'Pantoprazole + Domperidone (SR)', 'Pan-D, Pantocid DSR', '40 mg + 30 mg', 'Capsule', 'Oral', 'Gastric Protection Medicines', false, 'Pending'),
  ('ortho-049', 'Omeprazole', 'Omez', '20 mg', 'Capsule', 'Oral', 'Gastric Protection Medicines', false, 'Pending'),

  -- 10. Wound Care and Antiseptics
  ('ortho-050', 'Povidone-Iodine', 'Betadine, Wokadine', '10% w/v', 'Solution', 'Topical', 'Wound Care and Antiseptics', false, 'Pending'),
  ('ortho-051', 'Povidone-Iodine', 'Betadine Ointment', '5% w/w', 'Ointment', 'Topical', 'Wound Care and Antiseptics', false, 'Pending'),
  ('ortho-052', 'Mupirocin', 'T-Bact, Supirocin', '2% w/w', 'Ointment', 'Topical', 'Wound Care and Antiseptics', false, 'Pending'),

  -- 11. Local Anesthetics
  ('ortho-053', 'Lignocaine Hydrochloride', 'Xylocaine, Lox 2%', '2% w/v (30 mL)', 'Injection', 'Infiltration/Local', 'Local Anesthetics', true, 'Pending'),
  ('ortho-054', 'Lignocaine Jelly', 'Xylocaine Jelly, Lox 2% Jelly', '2% w/w', 'Gel', 'Topical', 'Local Anesthetics', true, 'Pending'),
  ('ortho-055', 'Bupivacaine Hydrochloride', 'Sensorcaine, Anawin', '0.5% w/v (20 mL)', 'Injection', 'Infiltration/Local', 'Local Anesthetics', true, 'Pending'),

  -- 12. Anti-swelling Medicines
  ('ortho-056', 'Trypsin + Chymotrypsin', 'Chymoral Forte, Chymocip', '100,000 AU', 'Tablet', 'Oral', 'Anti-swelling Medicines', false, 'Pending'),
  ('ortho-057', 'Aceclofenac + Paracetamol + Serratiopeptidase', 'Zerodol-SP, Hifenac-D', '100 mg + 325 mg + 15 mg', 'Tablet', 'Oral', 'Anti-swelling Medicines', false, 'Pending'),

  -- 13. Post-operative Care Medicines
  ('ortho-058', 'Enoxaparin Sodium', 'Clexane, Lonopin', '40 mg / 0.4 mL PFS', 'Injection', 'Subcutaneous', 'Post-operative Care Medicines', true, 'Pending'),
  ('ortho-059', 'Pregabalin + Methylcobalamin', 'Maxgalin M, Gabapin M, Nurokind-PG', '75 mg + 750 mcg', 'Capsule', 'Oral', 'Post-operative Care Medicines', false, 'Pending'),

  -- Additional Verified Orthopedic, Trauma, Emergency & Post-Op Formulations
  ('ortho-060', 'Ibuprofen + Paracetamol', 'Combiflam', '400 mg + 325 mg', 'Tablet', 'Oral', 'Painkillers and Analgesics', false, 'Pending'),
  ('ortho-061', 'Tapentadol', 'Vantab, Tapaday, Aspadol', '50 mg', 'Tablet', 'Oral', 'Painkillers and Analgesics', true, 'Pending'),
  ('ortho-062', 'Tapentadol', 'Vantab, Tapaday, Aspadol', '100 mg', 'Tablet', 'Oral', 'Painkillers and Analgesics', true, 'Pending'),
  ('ortho-063', 'Naproxen', 'Naprosyn, Naxen', '250 mg', 'Tablet', 'Oral', 'Anti-inflammatory Medicines (NSAIDs)', false, 'Pending'),
  ('ortho-064', 'Naproxen', 'Naprosyn, Naxen', '500 mg', 'Tablet', 'Oral', 'Anti-inflammatory Medicines (NSAIDs)', false, 'Pending'),
  ('ortho-065', 'Diclofenac + Paracetamol', 'Voveran Plus, Reactin Plus', '50 mg + 325 mg', 'Tablet', 'Oral', 'Anti-inflammatory Medicines (NSAIDs)', false, 'Pending'),
  ('ortho-066', 'Tolperisone Hydrochloride', 'Myotop, Tolifast, Tolkem', '150 mg', 'Tablet', 'Oral', 'Muscle Relaxants', false, 'Pending'),
  ('ortho-067', 'Chlorzoxazone + Diclofenac + Paracetamol', 'Myospaz, Mobizox', '500 mg + 50 mg + 325 mg', 'Tablet', 'Oral', 'Muscle Relaxants', false, 'Pending'),
  ('ortho-068', 'Calcium + Calcitriol + Zinc', 'Gemcal, Shelcal-CT', '500 mg + 0.25 mcg + 7.5 mg', 'Capsule', 'Oral', 'Calcium Supplements', false, 'Pending'),
  ('ortho-069', 'Cissus quadrangularis (Hadjod)', 'Ciss Q, Hadjod', '500 mg', 'Tablet', 'Oral', 'Vitamin D3 and Bone Health Supplements', false, 'Pending'),
  ('ortho-070', 'Methylcobalamin (Vitamin B12)', 'Nurokind OD, Methycobal', '1500 mcg', 'Tablet', 'Oral', 'Vitamin D3 and Bone Health Supplements', false, 'Pending'),
  ('ortho-071', 'Risedronate Sodium', 'Risofos 35, Risedron', '35 mg', 'Tablet', 'Oral', 'Osteoporosis Medicines', false, 'Pending'),
  ('ortho-072', 'Denosumab', 'Prolia, Olimab, Denub', '60 mg / 1 mL PFS', 'Injection', 'Subcutaneous', 'Osteoporosis Medicines', true, 'Pending'),
  ('ortho-073', 'Piperacillin + Tazobactam', 'Piptaz, Tazobact, Pipzo', '4.5 g', 'Injection', 'IV', 'Antibiotics', true, 'Pending'),
  ('ortho-074', 'Teicoplanin', 'Targocid, Teicoplan', '400 mg', 'Injection', 'IV/IM', 'Antibiotics', true, 'Pending'),
  ('ortho-075', 'Amikacin Sulphate', 'Mikacin, Nkacin', '500 mg / 2 mL', 'Injection', 'IV/IM', 'Antibiotics', true, 'Pending'),
  ('ortho-076', 'Ciprofloxacin', 'Ciplox', '500 mg', 'Tablet', 'Oral', 'Antibiotics', true, 'Pending'),
  ('ortho-077', 'Metronidazole', 'Flagyl, Metrogyl', '400 mg', 'Tablet', 'Oral', 'Antibiotics', true, 'Pending'),
  ('ortho-078', 'Metronidazole', 'Flagyl IV, Metrogyl IV', '500 mg / 100 mL', 'Infusion', 'IV', 'Antibiotics', true, 'Pending'),
  ('ortho-079', 'Tetanus Immunoglobulin (Human)', 'TetGlob', '250 IU', 'Injection', 'IM', 'Emergency and Injectable Medicines', true, 'Pending'),
  ('ortho-080', 'Tetanus Immunoglobulin (Human)', 'TetGlob', '500 IU', 'Injection', 'IM', 'Emergency and Injectable Medicines', true, 'Pending'),
  ('ortho-081', 'Hydrocortisone Sodium Succinate', 'Efcorlin', '100 mg', 'Injection', 'IV/IM', 'Emergency and Injectable Medicines', true, 'Pending'),
  ('ortho-082', 'Dexamethasone Sodium Phosphate', 'Dexona', '4 mg / mL (2 mL)', 'Injection', 'IV/IM', 'Emergency and Injectable Medicines', true, 'Pending'),
  ('ortho-083', 'Rabeprazole Sodium', 'Rablet 20, Rabicip, Razo', '20 mg', 'Tablet', 'Oral', 'Gastric Protection Medicines', false, 'Pending'),
  ('ortho-084', 'Rabeprazole + Domperidone (SR)', 'Rablet-D, Veloz-D', '20 mg + 30 mg', 'Capsule', 'Oral', 'Gastric Protection Medicines', false, 'Pending'),
  ('ortho-085', 'Sucralfate', 'Sucrafil, Sucral', '1 g / 10 mL', 'Syrup', 'Oral', 'Gastric Protection Medicines', false, 'Pending'),
  ('ortho-086', 'Framycetin Sulphate', 'Soframycin', '1% w/w', 'Cream', 'Topical', 'Wound Care and Antiseptics', false, 'Pending'),
  ('ortho-087', 'Fusidic Acid', 'Fucidin', '2% w/w', 'Cream', 'Topical', 'Wound Care and Antiseptics', false, 'Pending'),
  ('ortho-088', 'Silver Nitrate (Ionic Gel)', 'Silverex Ionic', '0.2% w/w', 'Gel', 'Topical', 'Wound Care and Antiseptics', false, 'Pending'),
  ('ortho-089', 'Ropivacaine Hydrochloride', 'Ropin, Naropin', '0.5% (5 mg/mL)', 'Injection', 'Infiltration/Local', 'Local Anesthetics', true, 'Pending'),
  ('ortho-090', 'Serratiopeptidase', 'Bidanzen, Seradic', '10 mg', 'Tablet', 'Oral', 'Anti-swelling Medicines', false, 'Pending'),
  ('ortho-091', 'Rivaroxaban', 'Xarelto, Rivarox', '10 mg', 'Tablet', 'Oral', 'Post-operative Care Medicines', true, 'Pending'),
  ('ortho-092', 'Apixaban', 'Eliquis, Apigat', '2.5 mg', 'Tablet', 'Oral', 'Post-operative Care Medicines', true, 'Pending'),
  ('ortho-093', 'Lactulose', 'Duphalac', '10 g / 15 mL', 'Syrup', 'Oral', 'Post-operative Care Medicines', false, 'Pending')
on conflict (id) do nothing;
