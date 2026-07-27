import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Linking,
  Platform,
  StyleSheet,
} from 'react-native';
import { ChevronLeft, Search, ExternalLink, FileText, CheckCircle2, Bookmark } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../../lib/supabase';

const SCHEMES = [
  { id: '1', title: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)', benefits: '₹6,000 per year in three equal installments directly into bank accounts.', eligibility: 'All landholding farmer families (subject to certain exclusion criteria like high income taxpayers).', documents: 'Aadhar Card, Land Holding Documents, Bank Account Details.', deadline: 'Ongoing enrollment', applyLink: 'https://pmkisan.gov.in/' },
  { id: '2', title: 'PM Fasal Bima Yojana (Crop Insurance)', benefits: 'Financial support to farmers suffering crop loss/damage arising out of unforeseen events.', eligibility: 'All farmers including sharecroppers and tenant farmers growing notified crops in notified areas.', documents: 'Land Records, Sowing Certificate, Bank Passbook, ID Proof.', deadline: 'Before start of sowing season', applyLink: 'https://pmfby.gov.in/' },
  { id: '3', title: 'MGNREGA (Rural Employment)', benefits: 'Guarantees at least 100 days of wage employment in a financial year to rural households.', eligibility: 'Adult members of rural households willing to do unskilled manual work.', documents: 'Job Card application, Aadhaar Card, Passport photo.', deadline: 'Throughout the year', applyLink: 'https://nrega.nic.in/' },
  { id: '4', title: 'PM Ujjwala Yojana (Free Gas Connection)', benefits: 'Deposit-free LPG connection to women from BPL households.', eligibility: 'Women belonging to BPL households without an existing LPG connection.', documents: 'BPL Certificate, Ration Card, Aadhaar Card, Bank Details.', deadline: 'Ongoing scheme', applyLink: 'https://www.pmuy.gov.in/' },
  { id: '5', title: 'PM-KUSUM (Solar Water Pump Scheme)', benefits: '60% subsidy to farmers for installing solar water pumps.', eligibility: 'Individual farmers, groups of farmers, panchayats, cooperatives.', documents: 'Aadhaar, Land deeds, Bank passbook, mobile number.', deadline: 'State-wise timelines', applyLink: 'https://pmkusum.mnre.gov.in/' },
  { id: '6', title: 'Paramparagat Krishi Vikas Yojana (PKVY)', benefits: 'Financial assistance of ₹50,000 per hectare for organic cultivation and marketing.', eligibility: 'Farmers formed in clusters of 20 hectares in rural areas.', documents: 'Cluster details, land records, bank details.', deadline: 'Ongoing cluster formation', applyLink: 'https://dapq.gov.in/' },
  { id: '7', title: 'Soil Health Card Scheme', benefits: 'Free soil testing and report cards to improve crop productivity and fertilizer usage.', eligibility: 'All landholding farmers across India.', documents: 'Soil samples, Land details, Aadhaar card.', deadline: 'Bi-annual testing cycles', applyLink: 'https://soilhealth.dac.gov.in/' },
  { id: '8', title: 'PM Kisan Maandhan Yojana (Pension Scheme)', benefits: 'Assured monthly pension of ₹3,000 to small and marginal farmers after attaining 60 years.', eligibility: 'Small and marginal farmers aged between 18 and 40 years.', documents: 'Aadhaar, Bank Account, Mobile number.', deadline: 'Ongoing registration', applyLink: 'https://maandhan.in/' },
  { id: '9', title: 'Pradhan Mantri Krishi Sinchayee Yojana (PMKSY)', benefits: 'Subsidy for micro-irrigation systems (drip/sprinkler) to improve water usage efficiency.', eligibility: 'All farmers, self-help groups, and cooperative societies.', documents: 'Land registration details, Aadhaar card, electricity bill.', deadline: 'State-wise seasonal deadlines', applyLink: 'https://pmksy.gov.in/' },
  { id: '10', title: 'National Agriculture Market (e-NAM)', benefits: 'Online trading platform for agricultural commodities with transparent price discovery.', eligibility: 'Farmers, traders, commission agents, and farmer producer organizations (FPOs).', documents: 'Aadhaar, Bank account details, mobile number.', deadline: 'Open enrollment', applyLink: 'https://enam.gov.in/' },
  { id: '11', title: 'Agriculture Infrastructure Fund (AIF)', benefits: 'Interest subvention of 3% per annum for up to 7 years for building post-harvest infrastructure.', eligibility: 'Primary Agricultural Credit Societies, FPOs, Agri-entrepreneurs.', documents: 'Detailed Project Report (DPR), Land records, Bank loan approval.', deadline: 'Ongoing applications', applyLink: 'https://agriinfra.dac.gov.in/' },
  { id: '12', title: 'PM Matsya Sampada Yojana (PMMSY)', benefits: 'Subsidy for setting up fish ponds, cold storage, and purchasing fishing boats.', eligibility: 'Fishers, fish farmers, self-help groups, fisheries cooperatives.', documents: 'Fish farming training certificate, Land ownership/lease deed, Aadhaar.', deadline: 'State-wise annual windows', applyLink: 'https://dof.gov.in/pmmsy' },
  { id: '13', title: 'Dairy Entrepreneurship Development Scheme (DEDS)', benefits: 'Back-ended capital subsidy (25% to 33.33%) for establishing small modern dairy farms.', eligibility: 'Farmers, individual entrepreneurs, NGOs, self-help groups.', documents: 'Project report, Bank loan details, Caste certificate (if applicable).', deadline: 'Subject to annual fund allocation', applyLink: 'https://www.nabard.org/' },
  { id: '14', title: 'Rashtriya Krishi Vikas Yojana (RKVY)', benefits: 'Grants to farmers for customized agricultural development projects and allied sectors.', eligibility: 'Farmers, FPOs, and state agricultural departments.', documents: 'Project proposals, Land records, identity proof.', deadline: 'Ongoing projects', applyLink: 'https://rkvy.nic.in/' },
  { id: '15', title: 'National Livestock Mission (NLM)', benefits: 'Subsidy of up to 50% for establishing poultry, sheep, goat, and piggery breeding farms.', eligibility: 'Individual farmers, FPOs, joint liability groups, partnerships.', documents: 'Detailed project report, land documents, bank account, Aadhaar.', deadline: 'Ongoing application portal', applyLink: 'https://nlm.udyamimitra.in/' },
  { id: '16', title: 'National Bamboo Mission (NBM)', benefits: 'Financial assistance for setting up bamboo nurseries, cultivation, and handicraft units.', eligibility: 'Farmers owning cultivable land, cooperatives, and entrepreneurs.', documents: 'Land documents, Aadhaar, bank passbook, project proposal.', deadline: 'State-wise schedules', applyLink: 'https://nbm.nic.in/' },
  { id: '17', title: 'Sub-Mission on Agricultural Mechanization (SMAM)', benefits: 'Subsidy of 40% to 50% for purchasing tractors, power tillers, and sowing equipment.', eligibility: 'Small and marginal farmers, SC/ST, and women farmers.', documents: 'Land holding certificate, Aadhaar, Bank Details, equipment quotation.', deadline: 'State-wise seasonal application', applyLink: 'https://agrimachinery.nic.in/' },
  { id: '18', title: 'Mission for Integrated Development of Horticulture (MIDH)', benefits: 'Assistance for setting up greenhouses, cold storage, and expanding fruit/vegetable gardens.', eligibility: 'Horticulture farmers, FPOs, self-help groups.', documents: 'Land maps, soil test reports, Aadhaar, project plan.', deadline: 'Ongoing schemes', applyLink: 'https://midh.gov.in/' },
  { id: '19', title: 'PM Formalisation of Micro Food Processing Enterprises (PMFME)', benefits: 'Credit-linked subsidy of 35% (up to ₹10 lakh) for setting up or upgrading food processing units.', eligibility: 'Individual micro-enterprises, FPOs, SHGs, and cooperatives.', documents: 'Business registration, project report, bank statements, Aadhaar.', deadline: 'Ongoing registration', applyLink: 'https://pmfme.mofpi.gov.in/' },
  { id: '20', title: 'National Food Security Mission (NFSM)', benefits: 'Subsidized certified seeds, fertilizers, and pest management inputs for food crops.', eligibility: 'All farmers cultivating rice, wheat, pulses, and coarse cereals.', documents: 'Land record card, Aadhaar card, seed purchase receipt.', deadline: 'Sowing season start', applyLink: 'https://nfsm.gov.in/' },
  { id: '21', title: 'Rainfed Area Development (RAD)', benefits: 'Subsidy of up to 50% for adopting integrated farming systems (crops + livestock/horticulture).', eligibility: 'Farmers in rainfed or dryland regions.', documents: 'Land ownership certificate, bank details, Aadhaar.', deadline: 'Ongoing regional programs', applyLink: 'https://nmsa.dac.gov.in/' },
  { id: '22', title: 'Sub-Mission on Agroforestry (SMAF)', benefits: 'Financial aid for planting multipurpose trees along with agricultural crops on field bunds.', eligibility: 'All landholding farmers practicing tree cultivation.', documents: 'Land holdings, Aadhaar card, bank passbook.', deadline: 'Pre-monsoon season', applyLink: 'https://agroforestry.dac.gov.in/' },
  { id: '23', title: 'National Mission on Oilseeds and Oil Palm (NMOOP)', benefits: 'Subsidy for purchasing oilseed mini-kits, sprinklers, and setting up oil palm plantations.', eligibility: 'Farmers in notified oilseeds/oil palm growth districts.', documents: 'Land records, bank passbook, seed kit coupon.', deadline: 'Sowing season beginning', applyLink: 'https://nmoop.gov.in/' },
  { id: '24', title: 'Coconut Development Board Schemes', benefits: 'Financial help for new coconut plantings, coconut tree climbing training, and palm insurance.', eligibility: 'Coconut growers owning at least 0.2 hectares.', documents: 'Land records, Aadhaar card, Bank book.', deadline: 'Ongoing registration', applyLink: 'https://www.coconutboard.in/' },
  { id: '25', title: 'National Beekeeping and Honey Mission (NBHM)', benefits: 'Subsidies of up to 50% for purchasing bee hives, colonies, bee-keeping tools, and processing units.', eligibility: 'Farmers, landless laborers, and trained beekeepers.', documents: 'Beekeeping training certificate, Aadhaar, Bank Details.', deadline: 'Ongoing cluster selection', applyLink: 'https://nbhm.gov.in/' },
  { id: '26', title: 'PM Jan Dhan Yojana (PMJDY)', benefits: 'Zero-balance bank account with free RuPay debit card and ₹10,000 overdraft facility.', eligibility: 'All Indian citizens without an existing bank account.', documents: 'Aadhaar Card, Passport photo.', deadline: 'Ongoing enrollment', applyLink: 'https://www.pmjdy.gov.in/' },
  { id: '27', title: 'PM Suraksha Bima Yojana (PMSBY)', benefits: 'Accidental death and disability insurance cover of ₹2 lakh at a premium of just ₹20 per year.', eligibility: 'All bank account holders aged between 18 and 70 years.', documents: 'Aadhaar, Bank Account details, auto-debit consent form.', deadline: 'Annual auto-renewal by May 31', applyLink: 'https://www.jansuraksha.gov.in/' },
  { id: '28', title: 'PM Jeevan Jyoti Bima Yojana (PMJJBY)', benefits: 'Life insurance cover of ₹2 lakh in case of death due to any reason at ₹436 premium per year.', eligibility: 'All bank account holders aged between 18 and 50 years.', documents: 'Aadhaar, Bank details, Consent form.', deadline: 'Annual renewal by May 31', applyLink: 'https://www.jansuraksha.gov.in/' },
  { id: '29', title: 'Atal Pension Yojana (APY)', benefits: 'Guaranteed minimum pension of ₹1,000 to ₹5,000 per month after age 60.', eligibility: 'All citizens aged 18 to 40 years holding a savings bank account.', documents: 'Aadhaar, Bank Account, Mobile number.', deadline: 'Ongoing registration', applyLink: 'https://www.npscra.nsdl.co.in/' },
  { id: '30', title: 'Stand-Up India Scheme', benefits: 'Bank loans between ₹10 lakh and ₹1 crore for setting up greenfield enterprises.', eligibility: 'SC/ST and women entrepreneurs aged 18 years or older.', documents: 'Project profile, identity proofs, business plan.', deadline: 'Ongoing bank submissions', applyLink: 'https://www.standupmitra.in/' },
  { id: '31', title: 'DAY-NRLM (National Rural Livelihoods Mission)', benefits: 'Revolving fund and interest subsidy loans for rural women self-help groups (SHGs).', eligibility: 'Rural women belonging to poor households organized into SHGs.', documents: 'SHG resolution copy, SHG bank account, member Aadhaar cards.', deadline: 'Ongoing team formations', applyLink: 'https://nrlm.gov.in/' },
  { id: '32', title: 'PM Gram Sadak Yojana (PMGSY)', benefits: 'Provides all-weather road connectivity to unconnected rural habitations.', eligibility: 'Rural communities and panchayats.', documents: 'Panchayat request, habitation survey reports.', deadline: 'Government managed development', applyLink: 'https://omms.nic.in/' },
  { id: '33', title: 'PM Awas Yojana - Gramin (PMAY-G)', benefits: 'Financial assistance of ₹1.2 lakh (plains) to ₹1.3 lakh (hilly areas) for building houses.', eligibility: 'Rural families living in kutcha/dilapidated houses based on SECC data.', documents: 'Aadhaar, Bank account, land ownership document, SECC registration proof.', deadline: 'Ongoing registrations', applyLink: 'https://pmayg.nic.in/' },
  { id: '34', title: 'SVAMITVA Scheme (Rural Property Cards)', benefits: 'Provides official property cards to rural household owners for raising bank loans.', eligibility: 'Rural residential property owners in villages.', documents: 'Panchayat taxation records, Aadhaar card, boundary declaration.', deadline: 'State-wise drone surveying schedule', applyLink: 'https://svamitva.nic.in/' },
  { id: '35', title: 'Jal Jeevan Mission (JJM - Har Ghar Jal)', benefits: 'Provides clean, piped drinking water tap connections to every rural household.', eligibility: 'All rural households without existing tap water.', documents: 'Household details, Aadhaar card, community request.', deadline: 'Ongoing implementation', applyLink: 'https://jaljeevanmission.gov.in/' },
  { id: '36', title: 'Swachh Bharat Mission - Gramin (SBM-G)', benefits: 'Financial incentive of ₹12,000 for constructing an Individual Household Latrine (IHHL).', eligibility: 'Rural households without sanitation facilities.', documents: 'Aadhaar, Bank account details, construction photograph.', deadline: 'Ongoing schemes', applyLink: 'https://swachhbharatmission.gov.in/' },
  { id: '37', title: 'PM Kaushal Vikas Yojana (PMKVY)', benefits: 'Free agricultural skill training courses with industry-recognized certifications and reward money.', eligibility: 'Unemployed rural youth and school dropouts.', documents: 'Educational certificates, Aadhaar card, passport photos.', deadline: 'Batch-wise enrollments', applyLink: 'https://www.pmkvyofficial.org/' },
  { id: '38', title: "PM Street Vendor's AtmaNirbhar Nidhi (PM SVANidhi)", benefits: 'Collateral-free working capital loan of up to ₹10,000 with interest subsidy.', eligibility: 'Street vendors and hawkers operating in urban or peri-urban rural areas.', documents: 'Vendor identity certificate, Aadhaar card, bank details.', deadline: 'Ongoing credit linkage', applyLink: 'https://pmsvanidhi.mohua.gov.in/' },
  { id: '39', title: 'Rashtriya Gram Swaraj Abhiyan (RGSA)', benefits: 'Funds for training panchayat members in local governance and rural development schemes.', eligibility: 'Elected panchayat representatives and local rural leaders.', documents: 'Panchayat election certificate, identity proof.', deadline: 'Annual training calendars', applyLink: 'https://rgsa.nic.in/' },
  { id: '40', title: 'National Rural Health Mission (NRHM)', benefits: 'Free healthcare, immunization, and institutional delivery support (Janani Suraksha).', eligibility: 'Rural women, children, and underprivileged families.', documents: 'Ration card, Aadhaar card, delivery registration slip.', deadline: 'Ongoing health clinic access', applyLink: 'https://nhm.gov.in/' },
  { id: '41', title: 'PM Vishwakarma Scheme', benefits: 'Collateral-free loan of up to ₹3 lakh, skill upgrading, toolkit incentive of ₹15,000.', eligibility: 'Traditional artisans and craftsmen (carpenters, blacksmiths, potters, weavers, etc.).', documents: 'Artisan registration card, Aadhaar, Bank Details.', deadline: 'Ongoing registration portal', applyLink: 'https://pmvishwakarma.gov.in/' },
  { id: '42', title: 'Organic Farming Promotion Subsidy', benefits: 'Provides free organic seed kits, bio-fertilizers, and organic certifying agency assistance.', eligibility: 'Farmers converting from chemical to organic farming.', documents: 'Soil testing record, Land map, conversion plan.', deadline: 'Ongoing seasonal registrations', applyLink: 'https://pgsindia-ncof.gov.in/' },
  { id: '43', title: 'Agri-Business Incubation Program', benefits: 'Grants of up to ₹5 lakh to develop innovative agri-startups and farming businesses.', eligibility: 'Agri-graduates, young farmers, and rural startup teams.', documents: 'Start-up project pitch deck, business registration, Aadhaar.', deadline: 'Annual application cohorts', applyLink: 'https://www.icar.org.in/' },
  { id: '44', title: 'Credit Guarantee Scheme for Micro & Small Enterprises (CGTMSE)', benefits: 'Collateral-free bank loans for up to ₹2 crore for agro-allied business ventures.', eligibility: 'Agro-processing units, cold storages, retail shops.', documents: 'Project viability report, trade license, Aadhaar.', deadline: 'Ongoing bank applications', applyLink: 'https://www.cgtmse.in/' },
  { id: '45', title: 'Rashtriya Swasthya Bima Yojana (RSBY)', benefits: 'Cashless public health insurance coverage up to ₹30,000 per year for BPL families.', eligibility: 'Families classified below the poverty line.', documents: 'BPL Card, Aadhaar card, family health card.', deadline: 'Ongoing hospital benefits', applyLink: 'https://www.rsby.gov.in/' },
  { id: '46', title: 'National Seed Corporation (NSC) Scheme', benefits: 'Subsidized premium certified seeds (paddy, maize, wheat) directly to farming groups.', eligibility: 'Individual registered farmers and agricultural cooperative groups.', documents: 'Farmer registration ID, Land records, Bank account.', deadline: 'Before each sowing season', applyLink: 'https://www.indiaseeds.com/' },
  { id: '47', title: 'Kisan Credit Card (KCC) Scheme', benefits: 'Short-term credit loans up to ₹3 lakh with simple interest rates (4%) for crop cultivation needs.', eligibility: 'All farmers, owner-cultivators, tenant farmers, and sharecroppers.', documents: 'Land documents, crop cultivation details, identity proofs.', deadline: 'Ongoing bank registration', applyLink: 'https://www.sbi.co.in/' },
  { id: '48', title: 'PM Garib Kalyan Anna Yojana (PMGKAY)', benefits: 'Provides 5 kg of free foodgrains per month to eligible priority households.', eligibility: 'Ration card holders under NFSA.', documents: 'Ration card, Aadhaar card.', deadline: 'Ongoing distribution', applyLink: 'https://nfsa.gov.in/' },
  { id: '49', title: 'Drip Irrigation Subsidy Scheme', benefits: 'Up to 90% subsidy for installing water-saving drip and sprinkler irrigation tubes.', eligibility: 'Small and marginal farmers holding valid land titles.', documents: 'Aadhaar, Land ownership passbook, water source registration.', deadline: 'Pre-sowing seasons', applyLink: 'https://pmksy.gov.in/' },
  { id: '50', title: 'Horticulture Development Scheme', benefits: 'Subsidies of 50% for purchasing hybrid fruit plants and high-yield vegetable seeds.', eligibility: 'Horticulture land owners and community nurseries.', documents: 'Land registration details, Aadhaar, plant quotation.', deadline: 'June to August seasonal planting', applyLink: 'https://midh.gov.in/' },
  { id: '51', title: 'PM Daksh Yojana', benefits: 'Free skill development training with monthly stipend of ₹1,000 to ₹1,500 for rural artisans.', eligibility: 'Artisans belonging to marginalized classes aged 18 to 45.', documents: 'Caste certificate, income certificate, Aadhaar card.', deadline: 'Ongoing online application', applyLink: 'https://pmdaksh.dosje.gov.in/' },
  { id: '52', title: 'Agri-Clinics and Agri-Business Centres (ACABC)', benefits: 'Subsidy up to 44% for setting up agricultural clinics, soil testing labs, and advisory shops.', eligibility: 'Agriculture graduates and diploma holders.', documents: 'Degree certificate, business layout plan, bank sanction letter.', deadline: 'Batch selection windows', applyLink: 'https://www.agriclinics.net/' },
  { id: '53', title: 'National Mission for Sustainable Agriculture (NMSA)', benefits: 'Promotes climate-resilient farming techniques with up to 50% funding for composting pits.', eligibility: 'Farming communities and clusters.', documents: 'Land maps, Soil testing certificates, Aadhaar.', deadline: 'Seasonal projects', applyLink: 'https://nmsa.dac.gov.in/' },
  { id: '54', title: 'Deendayal Upadhyaya Gram Jyoti Yojana (DDUGJY)', benefits: 'Free electricity connections to BPL households and separation of agricultural feeder lines.', eligibility: 'Rural households without electricity connection.', documents: 'BPL card, Aadhaar card, electricity connection request form.', deadline: 'Ongoing infrastructure expansion', applyLink: 'https://ddugjy.gov.in/' },
  { id: '55', title: 'PM Kisan Samridhi Kendras (PMKSY)', benefits: 'Single-point retail outlet for agricultural inputs (seeds, fertilizers) and soil testing facilities.', eligibility: 'All farming communities across India.', documents: 'Aadhaar, farmer registry status.', deadline: 'Ongoing center rollout', applyLink: 'https://fertiliser.nic.in/' },
  { id: '56', title: 'Pradhan Mantri Annadata Aay Sanraksan Abhiyan (PM-AASHA)', benefits: 'Assures minimum support price (MSP) for oilseeds, pulses, and copra through price support/deficiency schemes.', eligibility: 'Oilseeds, pulses, and copra growing farmers.', documents: 'Land deeds, crop declaration form, bank passbook.', deadline: 'Seasonal procurement windows', applyLink: 'https://dacfw.nic.in/' },
  { id: '57', title: 'Kisan Urja Suraksha evam Utthaan Mahabhiyan (PM-KUSUM Component C)', benefits: 'Financial support to solarise grid-connected agriculture pumps (up to 7.5 HP) and sell surplus power back to the grid.', eligibility: 'Individual farmers with grid pump connection.', documents: 'Aadhaar card, Electricity bill, land records.', deadline: 'State-wise application schedules', applyLink: 'https://pmkusum.mnre.gov.in/' },
  { id: '58', title: 'ATMA Scheme (Agriculture Technology Management Agency)', benefits: 'Free training, demonstration of new technologies, exposure visits, and inputs for local farmer groups.', eligibility: 'All small, marginal, and progressive farmers organized in groups.', documents: 'Farmer interest group registration certificate, Aadhaar.', deadline: 'Ongoing capacity building cycles', applyLink: 'https://atma.dac.gov.in/' },
  { id: '59', title: 'PM Kisan Sampada Yojana (Food Processing Infrastructure)', benefits: 'Grant of 35% to 50% for building cold chain infrastructure, agro-processing clusters, and value addition units.', eligibility: 'Individual entrepreneurs, cooperatives, farmer producer groups (FPOs).', documents: 'DPR (Detailed Project Report), land/lease documents, bank loan details.', deadline: 'Ongoing cohorts', applyLink: 'https://mofpi.gov.in/' },
  { id: '60', title: 'National Mission for Ground Water Management (Atal Bhujal Yojana)', benefits: 'Grants and training for water harvesting structures and water-smart agricultural equipment.', eligibility: 'Communities in water-stressed blocks (GP-wise).', documents: 'Community group listing, land details.', deadline: 'Panchayat seasonal calendars', applyLink: 'https://ataljal.mowr.gov.in/' },
  { id: '61', title: 'National Project on Organic Farming (NPOF)', benefits: 'Subsidies up to 25% for setting up fruit/vegetable waste compost units and bio-fertilizer production.', eligibility: 'Agri-entrepreneurs, cooperatives, and progressive farmers.', documents: 'Project plan, land allotment, bank clearance, Aadhaar.', deadline: 'Subject to annual budget limits', applyLink: 'https://ncof.dac.gov.in/' },
  { id: '62', title: 'Integrated Scheme for Agricultural Marketing (ISAM)', benefits: 'Financial aid of 25% to 33.3% for developing scientific storage silos and agricultural market infrastructure.', eligibility: 'Farmers, cooperatives, agri-business companies.', documents: 'Infrastructure blueprint, project costing, Aadhaar, bank credentials.', deadline: 'Ongoing submission', applyLink: 'https://agmarknet.gov.in/' },
  { id: '63', title: 'Rashtriya Krishi Vikas Yojana - RAFTAAR (Innovation and Startup)', benefits: 'Funding of ₹5 lakh to ₹25 lakh for agro-technology startups, innovation grants, and incubator support.', eligibility: 'Students, youth, and farmers with innovative agricultural business ideas.', documents: 'Business proposal, prototype documentation, pitch deck.', deadline: 'Annual cohort applications', applyLink: 'https://rkvy.nic.in/' },
  { id: '64', title: 'Mahila Kisan Sashaktikaran Pariyojana (MKSP)', benefits: 'Capacity building and training specifically for women farmers to practice sustainable agriculture.', eligibility: 'Rural women farmers, members of local SHGs.', documents: 'SHG group membership card, Aadhaar, identity proof.', deadline: 'Continuous group induction', applyLink: 'https://mksp.gov.in/' },
  { id: '65', title: 'Livestock Insurance Scheme', benefits: 'Subsidized premium (up to 50% to 70%) to insure indigenous/crossbred milch cattle against death or disability.', eligibility: 'All dairy farmers owning high-yield cattle.', documents: 'Veterinary health certificate, animal tagging ID, bank account, Aadhaar.', deadline: 'Continuous insurance registration', applyLink: 'https://dahd.nic.in/' },
  { id: '66', title: 'Custom Hiring Centres (CHC) Subsidy Scheme', benefits: 'Subsidy of 40% to 80% to purchase high-value tractors, harvesters, and balers for rental custom hiring hubs.', eligibility: 'Agri-entrepreneurs, FPOs, registered farmer groups.', documents: 'CHC group resolution, machinery quotations, land ownership.', deadline: 'State-wise seasonal application windows', applyLink: 'https://agrimachinery.nic.in/' },
  { id: '67', title: 'PM Har Khet Ko Pani (HKKP - Surface Minor Irrigation)', benefits: 'Subsidy and infrastructure installation to create check dams, farm ponds, and community lift-irrigation.', eligibility: 'Clusters of small and marginal farmers.', documents: 'Land map, water user association registration, Aadhaar.', deadline: 'District project seasonal timelines', applyLink: 'https://pmksy.gov.in/' },
  { id: '68', title: 'Fisheries and Aquaculture Infrastructure Development Fund (FIDF)', benefits: 'Subsidized bank credit for building modern fish landing centers, ice plants, and fish processing units.', eligibility: 'Agri-entrepreneurs, private companies, state entities.', documents: 'Detailed project report, land lease, bank check.', deadline: 'Ongoing fund allocation', applyLink: 'https://nfdb.gov.in/' },
  { id: '69', title: 'National Mission on Oil palm Expansion (NMEO-OP)', benefits: 'Assistance of ₹29,000 per hectare for planting materials and cultivation maintenance support.', eligibility: 'Farmers with cultivable land in notified oil palm states.', documents: 'Land records, planting verification certificate, bank details.', deadline: 'Pre-planting monsoon season', applyLink: 'https://nmeo.gov.in/' },
  { id: '70', title: 'Beehive and Honey Production Subsidy', benefits: '50% financial assistance to acquire honeybee colonies, wooden hives, and modern extraction kits.', eligibility: 'Marginal farmers, landless workers, SHG members.', documents: 'Local training certificate, Aadhaar, bank passbook.', deadline: 'Seasonal cluster registration', applyLink: 'https://nbhm.gov.in/' }
];

const isSpecificDeadline = (deadline: string): boolean => {
  if (!deadline) return false;
  const lower = deadline.toLowerCase();
  
  // Vague keywords that represent generic or ongoing timelines
  const vagueKeywords = [
    'ongoing', 'throughout', 'state-wise', 'open', 'subject to', 
    'government', 'sowing', 'seasonal', 'pre-sowing', 'beginning', 
    'annual windows', 'annual fund', 'projects', 'enrollment', 'registration',
    'timelines', 'cycles', 'windows', 'schedules', 'cohorts', 'expansion',
    'managed', 'linkage', 'access', 'distribution', 'implementation',
    'season start', 'testing cycles'
  ];
  
  // If it mentions a specific month, it is a good specific deadline
  const months = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december', 'jan', 'feb', 'mar', 'apr', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const hasMonth = months.some(m => lower.includes(m));
  
  if (hasMonth) {
    return true;
  }
  
  const isVague = vagueKeywords.some(keyword => lower.includes(keyword));
  return !isVague;
};

export default function SchemesScreen({ navigation }: any) {
  const [schemes, setSchemes] = useState<any[]>(SCHEMES);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedScheme, setSelectedScheme] = useState<any | null>(null);
  const [savedSchemeIds, setSavedSchemeIds] = useState<string[]>([]);
  const [showOnlySaved, setShowOnlySaved] = useState(false);

  useEffect(() => {
    fetchDatabaseSchemes();
    loadSavedSchemes();
  }, []);

  const loadSavedSchemes = async () => {
    try {
      const saved = await AsyncStorage.getItem('@saved_schemes');
      if (saved) {
        setSavedSchemeIds(JSON.parse(saved));
      }
    } catch (e) {
      console.log('Failed to load saved schemes', e);
    }
  };

  const toggleSaveScheme = async (id: string) => {
    try {
      let updated = [...savedSchemeIds];
      if (updated.includes(id)) {
        updated = updated.filter(item => item !== id);
      } else {
        updated.push(id);
      }
      setSavedSchemeIds(updated);
      await AsyncStorage.setItem('@saved_schemes', JSON.stringify(updated));
    } catch (e) {
      console.log('Failed to save scheme toggle', e);
    }
  };

  const fetchDatabaseSchemes = async () => {
    try {
      const { data: dbSchemes, error } = await supabase.from('schemes').select('*');
      if (error) throw error;
      if (dbSchemes && dbSchemes.length > 0) {
        const mapped = dbSchemes.map((s: any) => ({
          id: s.id, title: s.title, benefits: s.benefits || '',
          eligibility: s.eligibility || '', documents: s.documents || '',
          deadline: s.deadline || 'Ongoing', applyLink: s.url || 'https://www.india.gov.in/',
        }));
        const combined = [...SCHEMES, ...mapped.filter((ms: any) => !SCHEMES.some(ls => ls.title.toLowerCase() === ms.title.toLowerCase()))];
        setSchemes(combined);
      } else {
        const schemesToSeed = SCHEMES.map(({ id, applyLink, ...rest }) => ({ ...rest, url: applyLink }));
        const { data: seededData, error: seedError } = await supabase.from('schemes').insert(schemesToSeed).select();
        if (seedError) throw seedError;
        if (seededData && seededData.length > 0) {
          const mapped = seededData.map((s: any) => ({
            id: s.id, title: s.title, benefits: s.benefits || '',
            eligibility: s.eligibility || '', documents: s.documents || '',
            deadline: s.deadline || 'Ongoing', applyLink: s.url || 'https://www.india.gov.in/',
          }));
          const combined = [...SCHEMES, ...mapped.filter((ms: any) => !SCHEMES.some(ls => ls.title.toLowerCase() === ms.title.toLowerCase()))];
          setSchemes(combined);
        }
      }
    } catch (e) {
      console.log('Supabase schemes load/seeding failed, using defaults:', e);
    }
  };

  const filteredSchemes = schemes.filter(s =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const displayedSchemes = filteredSchemes.filter(s =>
    !showOnlySaved || savedSchemeIds.includes(s.id)
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ChevronLeft color="#1f2937" size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Schemes & Subsidies</Text>
      </View>

      {/* ── ScrollView ── */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {!selectedScheme ? (
          <View>
            {/* Search */}
            <View style={styles.searchRow}>
              <Search color="#9ca3af" size={20} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search government schemes..."
                placeholderTextColor="#9ca3af"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            {/* Filter Tabs */}
            <View style={styles.filterRow}>
              <TouchableOpacity
                onPress={() => setShowOnlySaved(false)}
                style={[styles.filterTab, !showOnlySaved ? styles.filterTabActive : styles.filterTabInactive]}
              >
                <Text style={[styles.filterTabText, !showOnlySaved ? styles.filterTabTextActive : styles.filterTabTextInactive]}>
                  All Schemes ({filteredSchemes.length})
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setShowOnlySaved(true)}
                style={[styles.filterTab, showOnlySaved ? styles.filterTabActive : styles.filterTabInactive]}
              >
                <Text style={[styles.filterTabText, showOnlySaved ? styles.filterTabTextActive : styles.filterTabTextInactive]}>
                  Saved ({savedSchemeIds.length})
                </Text>
              </TouchableOpacity>
            </View>

            {displayedSchemes.map(scheme => {
              const isSaved = savedSchemeIds.includes(scheme.id);
              return (
                <TouchableOpacity
                  key={scheme.id}
                  onPress={() => setSelectedScheme(scheme)}
                  style={styles.schemeCard}
                >
                  <View style={styles.schemeCardTop}>
                    <Text style={styles.schemeTitle}>{scheme.title}</Text>
                    <TouchableOpacity onPress={() => toggleSaveScheme(scheme.id)} style={styles.bookmarkClickTarget}>
                      <Bookmark color={isSaved ? "#16a34a" : "#9ca3af"} fill={isSaved ? "#16a34a" : "transparent"} size={20} />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.schemeSnippet} numberOfLines={2}>
                    {scheme.benefits}
                  </Text>
                  <View style={styles.schemeCardBottom}>
                    {isSpecificDeadline(scheme.deadline) ? (
                      <Text style={styles.deadlineText}>Deadline: {scheme.deadline}</Text>
                    ) : (
                      <View style={{ flex: 1 }} />
                    )}
                    <Text style={styles.viewDetails}>View Details</Text>
                  </View>
                </TouchableOpacity>
              );
            })}

            {displayedSchemes.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>
                  {showOnlySaved ? "No saved schemes yet. Tap the bookmark icon to save schemes!" : "No schemes found matching search criteria."}
                </Text>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.detailCard}>
            <Text style={styles.detailTitle}>{selectedScheme.title}</Text>

            <View style={styles.detailSection}>
              <View style={styles.detailSectionHeader}>
                <CheckCircle2 color="#16a34a" size={18} />
                <Text style={styles.detailSectionLabel}>Benefits</Text>
              </View>
              <Text style={styles.detailBody}>{selectedScheme.benefits}</Text>
            </View>

            <View style={styles.detailSection}>
              <View style={styles.detailSectionHeader}>
                <FileText color="#2563eb" size={18} />
                <Text style={styles.detailSectionLabel}>Eligibility</Text>
              </View>
              <Text style={styles.detailBody}>{selectedScheme.eligibility}</Text>
            </View>

            <View style={styles.detailSection}>
              <View style={styles.detailSectionHeader}>
                <FileText color="#ea580c" size={18} />
                <Text style={styles.detailSectionLabel}>Required Documents</Text>
              </View>
              <Text style={styles.detailBody}>{selectedScheme.documents}</Text>
            </View>

            {isSpecificDeadline(selectedScheme.deadline) && (
              <Text style={styles.detailDeadline}>Deadline: {selectedScheme.deadline}</Text>
            )}

            <TouchableOpacity
              onPress={() => toggleSaveScheme(selectedScheme.id)}
              style={[
                styles.saveBtnDetail,
                savedSchemeIds.includes(selectedScheme.id) ? styles.savedBtnDetailActive : styles.savedBtnDetailInactive
              ]}
            >
              <Bookmark 
                color={savedSchemeIds.includes(selectedScheme.id) ? "white" : "#16a34a"} 
                fill={savedSchemeIds.includes(selectedScheme.id) ? "white" : "transparent"} 
                size={18} 
              />
              <Text style={[
                styles.saveBtnDetailText,
                { color: savedSchemeIds.includes(selectedScheme.id) ? "white" : "#16a34a" }
              ]}>
                {savedSchemeIds.includes(selectedScheme.id) ? 'Saved' : 'Save Scheme'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => Linking.openURL(selectedScheme.applyLink)}
              style={styles.applyBtn}
            >
              <Text style={styles.applyBtnText}>Apply Online</Text>
              <ExternalLink color="white" size={18} />
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setSelectedScheme(null)} style={styles.backSchemeBtn}>
              <Text style={styles.backSchemeBtnText}>Back to Schemes</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 12 : 48,
    paddingBottom: 16,
    paddingHorizontal: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  backBtn: { padding: 8, marginLeft: -8, marginRight: 4 },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#1f2937', marginLeft: 4 },

  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 60 },

  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  searchInput: { flex: 1, marginLeft: 12, fontSize: 15, color: '#1f2937' },

  filterRow: {
    flexDirection: 'row',
    marginBottom: 20,
    backgroundColor: '#f3f4f6',
    borderRadius: 14,
    padding: 4,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  filterTabActive: {
    backgroundColor: '#16a34a',
  },
  filterTabInactive: {
    backgroundColor: 'transparent',
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: '700',
  },
  filterTabTextActive: {
    color: 'white',
  },
  filterTabTextInactive: {
    color: '#4b5563',
  },

  schemeCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 20,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  schemeCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  schemeTitle: { fontWeight: '700', fontSize: 15, color: '#1f2937', flex: 1, marginRight: 8, lineHeight: 22 },
  bookmarkClickTarget: { padding: 8, margin: -8 },
  schemeSnippet: { fontSize: 13, color: '#6b7280', marginBottom: 14, lineHeight: 19 },
  schemeCardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#f9fafb', paddingTop: 10 },
  deadlineText: { fontSize: 12, color: '#ef4444', fontWeight: '600' },
  viewDetails: { fontSize: 12, color: '#16a34a', fontWeight: '700' },

  emptyState: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 24,
  },

  detailCard: {
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 40,
  },
  detailTitle: { fontSize: 22, fontWeight: '800', color: '#1f2937', marginBottom: 20, lineHeight: 30 },
  detailSection: { marginBottom: 18 },
  detailSectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  detailSectionLabel: { fontSize: 15, fontWeight: '700', color: '#374151', marginLeft: 8 },
  detailBody: { fontSize: 14, color: '#4b5563', lineHeight: 22, marginLeft: 26 },
  detailDeadline: { fontSize: 13, color: '#ef4444', fontWeight: '700', marginBottom: 24 },

  saveBtnDetail: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    marginBottom: 12,
  },
  savedBtnDetailActive: {
    backgroundColor: '#16a34a',
    borderColor: '#16a34a',
  },
  savedBtnDetailInactive: {
    backgroundColor: 'white',
    borderColor: '#16a34a',
  },
  saveBtnDetailText: {
    fontWeight: '700',
    fontSize: 15,
  },

  applyBtn: {
    backgroundColor: '#16a34a',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#16a34a',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 12,
  },
  applyBtnText: { color: 'white', fontWeight: '700', fontSize: 16, marginRight: 6 },
  backSchemeBtn: { backgroundColor: '#f3f4f6', paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  backSchemeBtnText: { fontWeight: '700', color: '#374151', fontSize: 14 },
});
