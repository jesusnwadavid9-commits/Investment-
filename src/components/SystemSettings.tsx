import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { useSystemConfig } from "./SystemConfigContext";
import { 
  Settings, Globe, Bell, CreditCard, Landmark, Share2, Wrench, Wallet, 
  Search, Box, List, UserCheck, UserCircle, Languages, Puzzle, Clock, 
  Shield, Bot, Cookie, FileCode, Network, Image, Cog, Search as SearchIcon,
  ArrowLeft, Save, Upload, TrendingUp, Mail, Smartphone, Copy, Check, Send, Pencil, EyeOff
} from "lucide-react";

interface SettingItem {
  id: string;
  title: string;
  description: string;
  icon: any;
}

export default function SystemSettings({ onBack, initialSetting }: { onBack?: () => void, initialSetting?: string | null }) {
  const { configs, updateConfigs } = useSystemConfig();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSetting, setSelectedSetting] = useState<string | null>(initialSetting || null);

  // Local state for form inputs
  const [siteName, setSiteName] = useState(configs.siteName);
  const [siteTitle, setSiteTitle] = useState(configs.siteTitle);
  const [baseColor, setBaseColor] = useState(configs.baseColor);
  const [secondaryColor, setSecondaryColor] = useState(configs.secondaryColor);
  const [currency, setCurrency] = useState(configs.currency);
  const [currencySymbol, setCurrencySymbol] = useState(configs.currencySymbol);

  const [emailFromName, setEmailFromName] = useState(configs.emailFromName);
  const [emailFromEmail, setEmailFromEmail] = useState(configs.emailFromEmail);
  const [emailBody, setEmailBody] = useState(configs.emailBody);

  const [saving, setSaving] = useState(false);
  const [notificationTab, setNotificationTab] = useState<'email' | 'sms' | 'push'>('email');
  const [gatewayTab, setGatewayTab] = useState<'automatic' | 'manual'>('automatic');
  const [gatewaySearch, setGatewaySearch] = useState("");
  const [selectedGateway, setSelectedGateway] = useState<any>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    setSiteName(configs.siteName);
    setSiteTitle(configs.siteTitle);
    setBaseColor(configs.baseColor);
    setSecondaryColor(configs.secondaryColor);
    setCurrency(configs.currency);
    setCurrencySymbol(configs.currencySymbol);
    setEmailFromName(configs.emailFromName);
    setEmailFromEmail(configs.emailFromEmail);
    setEmailBody(configs.emailBody);
  }, [configs]);

  useEffect(() => {
    if (initialSetting !== undefined) {
      setSelectedSetting(initialSetting || null);
    }
  }, [initialSetting]);

  const settings: SettingItem[] = [
    { id: 'general', title: 'General Setting', description: 'Configure the fundamental information of the site.', icon: Cog },
    { id: 'logo-favicon', title: 'Logo and Favicon', description: 'Upload your logo and favicon here.', icon: Image },
    { id: 'system-config', title: 'System Configuration', description: 'Control all of the basic modules of the system.', icon: Settings },
    { id: 'notification', title: 'Notification Settings', description: 'Control and configure overall notification elements of the system.', icon: Bell },
    { id: 'payment-gateways', title: 'Payment Gateways', description: 'Configure automatic or manual payment gateways to accept payment from users.', icon: CreditCard },
    { id: 'withdraw-methods', title: 'Withdrawals Methods', description: 'Setup manual withdrawal method so that users of the system can make payout requests through those methods.', icon: Landmark },
    { id: 'pusher', title: 'Pusher Configuration', description: 'Configure Pusher for real-time notifications and updates.', icon: Share2 },
    { id: 'chart', title: 'Chart Setting', description: 'Configure the settings for charts and data visualizations.', icon: Wrench },
    { id: 'wallet', title: 'Wallet Setting', description: 'Configure settings related to wallets and financial management.', icon: Wallet },
    { id: 'currency-provider', title: 'Currency Data Provider', description: 'Manage settings for currency data providers and exchange rates.', icon: Globe },
    { id: 'seo', title: 'SEO Configuration', description: 'Configure proper meta title, meta description, meta keywords, etc to make the system SEO-friendly.', icon: SearchIcon },
    { id: 'frontend', title: 'Manage Frontend', description: 'Control all of the frontend contents of the system.', icon: Box },
    { id: 'pages', title: 'Manage Pages', description: 'Control dynamic and static pages of the system.', icon: List },
    { id: 'kyc', title: 'KYC Setting', description: 'Configure the dynamic input field to collect information of your client if you need.', icon: UserCheck },
    { id: 'social-login', title: 'Social Login Setting', description: 'Provide the required information here to use the login system by social media.', icon: UserCircle },
    { id: 'language', title: 'Language', description: 'Configure your required languages and keywords to localize the system.', icon: Languages },
    { id: 'extensions', title: 'Extensions', description: 'Manage extensions of the system here to extend some extra features of the system.', icon: Puzzle },
    { id: 'cron', title: 'Cron Job Setting', description: 'Configure cron job to automate some operations of the system.', icon: Clock },
    { id: 'policy', title: 'Policy Pages', description: 'Configure your policy and terms of the system here.', icon: Shield },
    { id: 'maintenance', title: 'Maintenance Mode', description: 'Enable or disable the maintenance mode of the system when required.', icon: Bot },
    { id: 'gdpr', title: 'GDPR Cookie', description: 'Set GDPR Cookie policy if required. It will ask visitor of the system to accept if enabled.', icon: Cookie },
    { id: 'custom-css', title: 'Custom CSS', description: 'Write custom css here to modify some styles of frontend of the system if you need to.', icon: FileCode },
    { id: 'sitemap', title: 'Sitemap XML', description: 'Insert the sitemap XML here to enhance SEO performance.', icon: Network },
    { id: 'robots', title: 'Robots txt', description: 'Insert the robots.txt content here to enhance bot web crawlers and instruct them on how to interact with certain areas of the website.', icon: Bot },
  ];

  const filteredSettings = settings.filter(s => 
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleGeneralSubmit = async () => {
    setSaving(true);
    try {
      await updateConfigs({
        siteName,
        siteTitle,
        baseColor,
        secondaryColor,
        currency,
        currencySymbol,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleNotificationSubmit = async () => {
    setSaving(true);
    try {
      await updateConfigs({
        emailFromName,
        emailFromEmail,
        emailBody,
      });
    } finally {
      setSaving(false);
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const configMapping: { [key: string]: string } = {
    'user-registration': 'userRegistration',
    'force-ssl': 'forceSsl',
    'agree-policy': 'agreePolicy',
    'force-password': 'forcePassword',
    'kyc': 'kyc',
    'email-verify': 'emailVerify',
    'email-notify': 'emailNotify',
    'mobile-verify': 'mobileVerify',
    'sms-notify': 'smsNotify',
    'push-notify': 'pushNotify',
    'language': 'language',
    'metamask': 'metamask',
  };

  const toggleConfig = async (id: string) => {
    const configKey = configMapping[id] as any;
    await updateConfigs({ [configKey]: !((configs as any)[configKey]) });
  };

  const toggleGateway = async (gatewayId: string) => {
    const updatedGateways = configs.gateways.map(g => 
      g.id === gatewayId ? { ...g, enabled: !g.enabled } : g
    );
    await updateConfigs({ gateways: updatedGateways });
  };

  const updateGatewaySettings = async (gatewayId: string, updates: Partial<any>) => {
    const updatedGateways = configs.gateways.map(g => 
      g.id === gatewayId ? { ...g, ...updates } : g
    );
    await updateConfigs({ gateways: updatedGateways });
  };

  const isEnabled = (id: string) => {
    const configKey = configMapping[id] as any;
    return (configs as any)[configKey];
  };

  const selectedItem = settings.find(s => s.id === selectedSetting);

  if (selectedSetting) {
    return (
      <div className="pb-10 bg-[#f1f3f7] min-h-screen px-4 sm:px-8">
        <div className="max-w-7xl mx-auto pt-8">
          <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => selectedGateway ? setSelectedGateway(null) : setSelectedSetting(null)}
              className="flex items-center gap-2 px-5 py-2.5 bg-white border border-brand-blue text-brand-blue rounded-md font-bold text-sm hover:bg-brand-blue hover:text-white transition-all shadow-sm group"
            >
              <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
              Back
            </button>
            <h2 className="text-[26px] font-bold text-[#344161] tracking-tight">
              {selectedGateway ? `Edit ${selectedGateway.name}` : (selectedSetting === 'notification' ? 'Global Email Template' : selectedItem?.title)}
            </h2>
          </div>
        </div>

        <div className="bg-white rounded-[10px] p-4 sm:p-8 shadow-sm border border-gray-100">
          {selectedSetting === 'general' ? (
            <div className="space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-sm font-bold text-[#344161]">Site Name</label>
                  <input 
                    className="w-full p-4 bg-gray-50 rounded-xl border border-gray-100 outline-none focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/5 transition-all" 
                    value={siteName}
                    onChange={(e) => setSiteName(e.target.value)}
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-sm font-bold text-[#344161]">Site Title</label>
                  <input 
                    className="w-full p-4 bg-gray-50 rounded-xl border border-gray-100 outline-none focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/5 transition-all" 
                    value={siteTitle}
                    onChange={(e) => setSiteTitle(e.target.value)}
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-sm font-bold text-[#344161]">Base Color</label>
                  <div className="flex gap-4">
                    <input 
                      type="color" 
                      className="w-20 h-14 p-1 bg-gray-50 rounded-xl border border-gray-100 outline-none cursor-pointer" 
                      value={baseColor}
                      onChange={(e) => setBaseColor(e.target.value)}
                    />
                    <input 
                      className="flex-1 p-4 bg-gray-50 rounded-xl border border-gray-100 outline-none focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/5 transition-all font-mono" 
                      value={baseColor}
                      onChange={(e) => setBaseColor(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-sm font-bold text-[#344161]">Secondary Color</label>
                  <div className="flex gap-4">
                    <input 
                      type="color" 
                      className="w-20 h-14 p-1 bg-gray-50 rounded-xl border border-gray-100 outline-none cursor-pointer" 
                      value={secondaryColor}
                      onChange={(e) => setSecondaryColor(e.target.value)}
                    />
                    <input 
                      className="flex-1 p-4 bg-gray-50 rounded-xl border border-gray-100 outline-none focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/5 transition-all font-mono" 
                      value={secondaryColor}
                      onChange={(e) => setSecondaryColor(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-sm font-bold text-[#344161]">Currency</label>
                  <input 
                    className="w-full p-4 bg-gray-50 rounded-xl border border-gray-100 outline-none focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/5 transition-all" 
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-sm font-bold text-[#344161]">Currency Symbol</label>
                  <input 
                    className="w-full p-4 bg-gray-50 rounded-xl border border-gray-100 outline-none focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/5 transition-all" 
                    value={currencySymbol}
                    onChange={(e) => setCurrencySymbol(e.target.value)}
                  />
                </div>
              </div>

              <div className="pt-6 border-t border-gray-100">
                <button 
                  onClick={handleGeneralSubmit}
                  disabled={saving}
                  className="w-full flex items-center justify-center gap-3 bg-brand-blue text-white px-8 py-4 rounded-xl font-bold hover:shadow-xl transition-all shadow-lg shadow-brand-blue/20 disabled:opacity-50"
                >
                  <Save size={20} />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          ) : selectedSetting === 'logo-favicon' ? (
            <div className="space-y-10">
              {/* Info Box */}
              <div className="bg-[#e9f1ff] border border-[#cbd9ff] rounded-lg p-6">
                <p className="text-[#3c8bff] text-sm leading-relaxed font-semibold">
                  If the logo and favicon are not changed after you update from this page, please clear the cache from your browser. As we keep the filename the same after the update, it may show the old image for the cache. usually, it works after clear the cache but if you still see the old logo or favicon, it may be caused by server level or network level caching. Please clear them too.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-12 max-w-5xl">
                {/* Logo For Dark Background */}
                <div className="space-y-4">
                  <label className="text-lg font-bold text-[#344161]">Logo For Dark Background</label>
                  <div className="relative group">
                    <div className="bg-[#0c0d38] rounded-xl p-12 flex items-center justify-center min-h-[200px]">
                      <div className="flex items-center gap-2">
                        <div className="w-12 h-12 bg-brand-blue rounded-xl flex items-center justify-center">
                          <TrendingUp className="text-white" size={28} />
                        </div>
                        <span className="text-3xl font-bold text-white tracking-tight">{configs.siteName}</span>
                      </div>
                    </div>
                    <label className="absolute bottom-4 right-4 w-12 h-12 bg-[#4c5de9] rounded-full flex items-center justify-center text-white cursor-pointer shadow-lg hover:scale-110 transition-transform">
                      <Upload size={20} />
                      <input type="file" className="hidden" />
                    </label>
                  </div>
                  <p className="text-sm text-gray-400 font-medium italic">Supported Files: .png, .jpg, .jpeg.</p>
                </div>

                {/* Logo For Base Background */}
                <div className="space-y-4">
                  <label className="text-lg font-bold text-[#344161]">Logo For Base Background</label>
                  <div className="relative group">
                    <div className="bg-brand-blue rounded-xl p-12 flex items-center justify-center min-h-[200px]">
                      <div className="flex items-center gap-2">
                        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                          <TrendingUp className="text-white" size={28} />
                        </div>
                        <span className="text-3xl font-bold text-white tracking-tight">{configs.siteName}</span>
                      </div>
                    </div>
                    <label className="absolute bottom-4 right-4 w-12 h-12 bg-[#4c5de9] rounded-full flex items-center justify-center text-white cursor-pointer shadow-lg hover:scale-110 transition-transform">
                      <Upload size={20} />
                      <input type="file" className="hidden" />
                    </label>
                  </div>
                  <p className="text-sm text-gray-400 font-medium italic">Supported Files: .png, .jpg, .jpeg.</p>
                </div>

                {/* Favicon */}
                <div className="space-y-4">
                  <label className="text-lg font-bold text-[#344161]">Favicon</label>
                  <div className="relative group">
                    <div className="bg-[#f1f3f7] rounded-xl p-12 flex items-center justify-center min-h-[250px]">
                      <div className="w-32 h-32 bg-brand-blue rounded-2xl flex items-center justify-center shadow-2xl">
                        <TrendingUp className="text-white" size={64} />
                      </div>
                    </div>
                    <label className="absolute bottom-4 right-4 w-12 h-12 bg-[#4c5de9] rounded-full flex items-center justify-center text-white cursor-pointer shadow-lg hover:scale-110 transition-transform">
                      <Upload size={20} />
                      <input type="file" className="hidden" />
                    </label>
                  </div>
                  <p className="text-sm text-gray-400 font-medium italic">Supported Files: .png, .jpg, .jpeg.</p>
                </div>
              </div>

              <div className="pt-6 border-t border-gray-100">
                <button className="w-full flex items-center justify-center gap-3 bg-brand-blue text-white px-8 py-4 rounded-xl font-bold hover:shadow-xl transition-all shadow-lg shadow-brand-blue/20">
                  <Save size={20} />
                  Submit
                </button>
              </div>
            </div>
          ) : selectedSetting === 'system-config' ? (
            <div className="space-y-0">
              {[
                { id: 'user-registration', title: 'User Registration', desc: 'If you disable this module, no one can register on this system.' },
                { id: 'force-ssl', title: 'Force SSL', desc: 'By enabling Force SSL (Secure Sockets Layer) the system will force a visitor that he/she must have to visit in secure mode. Otherwise, the site will be loaded in secure mode.' },
                { 
                  id: 'agree-policy', 
                  title: 'Agree Policy', 
                  desc: (
                    <>
                      If you enable this module, that means a user must have to agree with your system's <span className="text-brand-blue cursor-pointer hover:underline text-xs">policies</span> during registration.
                    </>
                  ) 
                },
                { id: 'force-password', title: 'Force Secure Password', desc: 'By enabling this module, a user must set a secure password while signing up or changing the password.' },
                { 
                  id: 'kyc', 
                  title: 'KYC Verification', 
                  desc: (
                    <>
                      If you enable <span className="font-bold text-[#344161]">KYC (Know Your Client)</span> module, users must have to submit <span className="text-brand-blue cursor-pointer hover:underline text-xs">the required data</span>. Otherwise, any money out transaction will be prevented by this system.
                    </>
                  ) 
                },
                { id: 'email-verify', title: 'Email Verification', desc: 'If you enable Email Verification, users have to verify their email to access the dashboard. A 6-digit verification code will be sent to their email to be verified. Note: Make sure that the Email Notification module is enabled' },
                { id: 'email-notify', title: 'Email Notification', desc: 'If you enable this module, the system will send emails to users where needed. Otherwise, no email will be sent. So be sure before disabling this module that, the system doesn\'t need to send any emails.' },
                { id: 'mobile-verify', title: 'Mobile Verification', desc: 'If you enable Mobile Verification, users have to verify their mobile to access the dashboard. A 6-digit verification code will be sent to their mobile to be verified. Note: Make sure that the SMS Notification module is enabled' },
                { id: 'sms-notify', title: 'SMS Notification', desc: 'If you enable this module, the system will send SMS to users where needed. Otherwise, no SMS will be sent. So be sure before disabling this module that, the system doesn\'t need to send any SMS.' },
                { 
                  id: 'push-notify', 
                  title: 'Push Notification', 
                  desc: (
                    <>
                      If you enable this module, the system will send push notifications to users. Otherwise, no push notification will be sent. <span className="text-brand-blue cursor-pointer hover:underline text-xs">Setting here</span>
                    </>
                  ) 
                },
                { id: 'language', title: 'Language Option', desc: 'If you enable this module, users can change the language according to their needs.' },
                { id: 'metamask', title: 'Metamask Login', desc: 'If you enable this module, users can Login/Register via metamask' },
              ].map((item) => (
                <div key={item.id} className="py-8 px-2 border-b border-gray-100 last:border-0 flex flex-col gap-6">
                  <div>
                    <h4 className="text-[19px] font-bold text-[#344161] mb-2">{item.title}</h4>
                    <p className="text-[15px] text-[#8d99ae] font-medium leading-relaxed max-w-5xl">{item.desc}</p>
                  </div>
                  <div 
                    onClick={() => toggleConfig(item.id)}
                    className={`w-[160px] h-[52px] rounded-xl p-1.5 cursor-pointer transition-all flex items-center relative ${
                      isEnabled(item.id) ? 'bg-[#28c76f]' : 'bg-[#ea5455]'
                    }`}
                  >
                    <div className="flex-1 text-center text-xl font-medium text-white">
                      {isEnabled(item.id) ? 'Enable' : 'Disable'}
                    </div>
                    <div className={`absolute w-[18px] h-[36px] bg-[#0c0d38] rounded-[6px] shadow-lg transform transition-transform duration-300 ${
                      isEnabled(item.id) ? 'translate-x-[132px]' : 'translate-x-[6px]'
                    }`} />
                  </div>
                </div>
              ))}

              <div className="pt-10">
                <button className="w-full flex items-center justify-center gap-3 bg-brand-blue text-white px-8 py-4 rounded-xl font-bold hover:shadow-xl transition-all shadow-lg shadow-brand-blue/20">
                  Submit
                </button>
              </div>
            </div>
          ) : selectedSetting === 'notification' ? (
            <div className="space-y-10">
              {/* Notification Tabs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  { id: 'email', title: 'Email Template', icon: Mail },
                  { id: 'sms', title: 'SMS Template', icon: Smartphone },
                  { id: 'push', title: 'Push Notification Template', icon: Bell },
                ].map((tab) => (
                  <button 
                    key={tab.id}
                    onClick={() => setNotificationTab(tab.id as any)}
                    className={`p-10 rounded-xl border-4 transition-all flex flex-col items-center justify-center gap-4 ${
                      notificationTab === tab.id 
                        ? 'border-brand-blue bg-white shadow-xl scale-[1.02]' 
                        : 'border-transparent bg-gray-100 hover:bg-gray-200'
                    }`}
                  >
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-colors ${
                      notificationTab === tab.id ? 'bg-brand-blue text-white' : 'bg-white text-gray-400'
                    }`}>
                      <tab.icon size={36} />
                    </div>
                    <span className={`text-[20px] font-bold tracking-tight ${notificationTab === tab.id ? 'text-[#344161]' : 'text-gray-400'}`}>
                      {tab.title}
                    </span>
                  </button>
                ))}
              </div>

              {notificationTab === 'email' ? (
                <div className="space-y-10">
                   {/* Shortcodes Table */}
                   <div className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm">
                      <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-100">
                          <tr>
                            <th className="px-6 py-4 text-sm font-bold text-[#344161]">Short Code</th>
                            <th className="px-6 py-4 text-sm font-bold text-[#344161]">Description</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {[
                            { code: '{{fullname}}', desc: 'Full Name of User' },
                            { code: '{{username}}', desc: 'Username of User' },
                            { code: '{{message}}', desc: 'Message' },
                            { code: '{{site_name}}', desc: 'Name of your site' },
                            { code: '{{site_currency}}', desc: 'Currency of your site' },
                            { code: '{{currency_symbol}}', desc: 'Symbol of currency' },
                          ].map((item) => (
                            <tr key={item.code} className="hover:bg-gray-50/50 transition-colors">
                              <td className="px-6 py-6">
                                <div className="flex items-center justify-between gap-4">
                                  <code className="text-brand-blue font-bold text-base">{item.code}</code>
                                  <button 
                                    onClick={() => copyToClipboard(item.code, item.code)}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                                      copiedKey === item.code 
                                        ? 'bg-green-100 text-green-600' 
                                        : 'bg-brand-blue/10 text-brand-blue hover:bg-brand-blue hover:text-white'
                                    }`}
                                  >
                                    {copiedKey === item.code ? <Check size={14} /> : <Copy size={14} />}
                                    {copiedKey === item.code ? 'Copied' : 'Copy'}
                                  </button>
                                </div>
                              </td>
                              <td className="px-6 py-6 text-[15px] text-[#8d99ae] font-medium">{item.desc}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                   </div>

                   {/* Email Settings Form */}
                   <div className="space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-3">
                          <label className="text-sm font-bold text-[#344161]">Email Sent From - Name <span className="text-red-500">*</span></label>
                          <input 
                            className="w-full p-4 bg-gray-50 rounded-xl border border-gray-100 outline-none focus:border-brand-blue transition-all" 
                            placeholder="Email address"
                            value={emailFromName}
                            onChange={(e) => setEmailFromName(e.target.value)}
                          />
                        </div>
                        <div className="space-y-3">
                          <label className="text-sm font-bold text-[#344161]">Email Sent From - Email <span className="text-red-500">*</span></label>
                          <input 
                            className="w-full p-4 bg-gray-50 rounded-xl border border-gray-100 outline-none focus:border-brand-blue transition-all" 
                            placeholder="Email address"
                            value={emailFromEmail}
                            onChange={(e) => setEmailFromEmail(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="space-y-3">
                        <label className="text-sm font-bold text-[#344161]">Email Body <span className="text-red-500">*</span></label>
                        <textarea 
                          className="w-full p-6 bg-gray-50 rounded-xl border border-gray-100 outline-none focus:border-brand-blue transition-all min-h-[400px] font-mono text-sm leading-relaxed mb-8" 
                          value={emailBody}
                          onChange={(e) => setEmailBody(e.target.value)}
                        />
                        
                        {/* Live Preview */}
                        <div className="space-y-4">
                          <label className="text-sm font-bold text-[#344161]">Email Preview</label>
                          <div className="bg-[#f8f9fc] p-4 md:p-8 rounded-xl border border-dashed border-gray-200 overflow-x-auto">
                             <div className="bg-white shadow-2xl rounded-lg overflow-hidden w-full max-w-[1200px] mx-auto border border-gray-100">
                                <div className="bg-[#2d3748] p-4 text-white text-center text-xs font-bold uppercase tracking-widest">
                                   This is a System Generated Email
                                </div>
                                <div className="bg-white p-6 border-b border-gray-50">
                                   <div className="flex items-center gap-3">
                                      <div className="w-10 h-10 bg-brand-blue rounded-lg flex items-center justify-center shadow-lg shadow-brand-blue/20">
                                         <TrendingUp size={24} className="text-white" />
                                      </div>
                                      <span className="text-2xl font-black text-[#0c0d38] tracking-tight">{siteName}</span>
                                   </div>
                                </div>
                                <div className="p-10 text-gray-700">
                                   <h2 className="text-2xl font-bold mb-6 text-[#344161]">Hello [Full Name] <span className="text-[#8d99ae] text-lg font-medium">([Username])</span></h2>
                                   <div className="text-[16px] leading-relaxed mb-8 text-[#5b6e8e] italic">
                                      <p>[This is where your message content will appear. The {"{{message}}"} tag will be replaced with the actual content.]</p>
                                   </div>
                                   <div className="pt-8 border-t border-gray-100 flex items-center justify-between">
                                      <p className="text-[11px] text-gray-400 font-bold uppercase tracking-widest leading-none">
                                        © {new Date().getFullYear()} {siteName.toUpperCase()} Platform.
                                      </p>
                                      <div className="h-6 w-[1px] bg-gray-100" />
                                      <p className="text-[11px] text-gray-400 font-bold uppercase tracking-widest leading-none">
                                        All Rights Reserved.
                                      </p>
                                   </div>
                                </div>
                                <div className="bg-[#eff2f7] p-8 text-center">
                                   <button className="bg-brand-blue text-white px-10 py-3 rounded-lg font-black text-sm uppercase tracking-wide shadow-lg shadow-brand-blue/30">
                                      Submit
                                   </button>
                                </div>
                             </div>
                          </div>
                        </div>
                      </div>
                   </div>

                   <div className="pt-6 border-t border-gray-100">
                    <button 
                      onClick={async () => {
                        setSaving(true);
                        try {
                          await updateConfigs({
                            emailFromName,
                            emailFromEmail,
                            emailBody,
                          });
                          window.dispatchEvent(new CustomEvent('switch-admin-view', { detail: 'send-notification' }));
                        } catch (error) {
                          console.error("Failed to save template:", error);
                          alert("Failed to save template");
                        } finally {
                          setSaving(false);
                        }
                      }}
                      disabled={saving}
                      className="w-full flex items-center justify-center gap-3 bg-brand-blue text-white px-8 py-5 rounded-xl font-bold hover:shadow-xl transition-all shadow-lg shadow-brand-blue/20 disabled:opacity-50 group"
                    >
                      <Send size={20} className="group-hover:translate-x-1 transition-transform" />
                      {saving ? 'Saving...' : 'Send Email'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400 italic">
                  <p>{notificationTab === 'sms' ? 'SMS Template' : 'Push Notification Template'} configuration coming soon.</p>
                </div>
              )}
            </div>
          ) : selectedSetting === 'payment-gateways' ? (
            <div className="space-y-6">
               {selectedGateway ? (
                 <div className="space-y-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-bold text-[#344161]">Edit {selectedGateway.name}</h3>
                      <button 
                        onClick={() => setSelectedGateway(null)}
                        className="flex items-center gap-2 px-4 py-2 border border-brand-blue text-brand-blue rounded-md font-bold text-xs hover:bg-brand-blue hover:text-white transition-all shadow-sm group"
                      >
                        <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
                        Back
                      </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                       {/* Left Column */}
                       <div className="lg:col-span-8 space-y-6">
                         <div className="bg-white p-6 rounded-lg border border-gray-100 shadow-md">
                           <h4 className="text-base font-bold text-[#344161] border-b border-gray-100 pb-3 mb-5">Global Setting</h4>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                             <div className="space-y-2">
                               <label className="text-xs font-bold text-[#344161] uppercase tracking-wider">Gateway Name</label>
                               <input className="w-full p-3 bg-gray-50 rounded-md border border-gray-200 outline-none focus:border-brand-blue transition-all text-sm font-medium" value={selectedGateway.name} readOnly />
                             </div>
                             <div className="space-y-2">
                               <label className="text-xs font-bold text-[#344161] uppercase tracking-wider">Currency</label>
                               <input className="w-full p-3 bg-white rounded-md border border-gray-200 outline-none focus:border-brand-blue transition-all text-sm font-medium" defaultValue="USD" />
                             </div>
                             <div className="space-y-2">
                               <label className="text-xs font-bold text-[#344161] uppercase tracking-wider">Symbol</label>
                               <input className="w-full p-3 bg-white rounded-md border border-gray-200 outline-none focus:border-brand-blue transition-all text-sm font-medium" defaultValue="$" />
                             </div>
                             <div className="space-y-2">
                               <label className="text-xs font-bold text-[#344161] uppercase tracking-wider">Rate</label>
                               <div className="flex">
                                 <span className="p-3 bg-gray-100 border border-r-0 border-gray-200 rounded-l-md text-sm font-bold text-gray-500 whitespace-nowrap">1 USD =</span>
                                 <input className="flex-1 p-3 bg-white border border-gray-200 outline-none focus:border-brand-blue transition-all text-sm font-medium" defaultValue="1.00" />
                                 <span className="p-3 bg-gray-100 border border-l-0 border-gray-200 rounded-r-md text-sm font-bold text-gray-500 whitespace-nowrap">USD</span>
                               </div>
                             </div>
                           </div>
                         </div>

                         {selectedGateway.manual ? (
                           <div className="bg-white p-6 rounded-lg border border-gray-100 shadow-md">
                             <h4 className="text-base font-bold text-[#344161] border-b border-gray-100 pb-3 mb-5">Deposit Instruction</h4>
                             <textarea className="w-full p-4 bg-white rounded-md border border-gray-200 outline-none focus:border-brand-blue transition-all min-h-[180px] text-sm font-medium leading-relaxed" defaultValue={`Please transfer the money to our bank account:
Bank Name: Global Commerce Bank
Acc Name: Admin
Acc Number: 1234567890
Routing: 0987654321`}></textarea>
                           </div>
                         ) : (
                           <div className="bg-white p-6 rounded-lg border border-gray-100 shadow-md">
                             <h4 className="text-base font-bold text-[#344161] border-b border-gray-100 pb-3 mb-5">Configuration</h4>
                             <div className="space-y-5">
                               <div className="space-y-2">
                                 <label className="text-xs font-bold text-[#344161] uppercase tracking-wider">Secret Key <span className="text-red-500">*</span></label>
                                 <input className="w-full p-3 bg-white rounded-md border border-gray-200 outline-none focus:border-brand-blue transition-all text-sm font-medium" type="password" defaultValue="************************" />
                               </div>
                               <div className="space-y-2">
                                 <label className="text-xs font-bold text-[#344161] uppercase tracking-wider">Publishable Key <span className="text-red-500">*</span></label>
                                 <input className="w-full p-3 bg-white rounded-md border border-gray-200 outline-none focus:border-brand-blue transition-all text-sm font-medium" defaultValue="pk_test_************************" />
                               </div>
                             </div>
                           </div>
                         )}

                         {selectedGateway.manual && (
                           <div className="bg-white p-6 rounded-lg border border-gray-100 shadow-md">
                             <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-5">
                               <h4 className="text-base font-bold text-[#344161]">User Data</h4>
                               <button className="px-3 py-1.5 bg-brand-blue text-white rounded-md text-xs font-bold hover:bg-brand-blue/90 transition-all flex items-center gap-1.5">
                                 <Puzzle size={14} />
                                 Add New
                               </button>
                             </div>
                             <div className="space-y-4">
                               <div className="bg-gray-50/50 p-4 rounded-lg border border-gray-200">
                                 <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                   <input className="p-2.5 bg-white border border-gray-200 rounded-md text-sm font-medium focus:border-brand-blue outline-none" defaultValue="Transaction ID" />
                                   <select className="p-2.5 bg-white border border-gray-200 rounded-md text-sm font-medium outline-none focus:border-brand-blue">
                                     <option>Input Text</option>
                                     <option>Textarea</option>
                                     <option>File Upload</option>
                                   </select>
                                   <select className="p-2.5 bg-white border border-gray-200 rounded-md text-sm font-medium outline-none focus:border-brand-blue">
                                     <option>Required</option>
                                     <option>Optional</option>
                                   </select>
                                   <button className="w-full h-[41px] flex items-center justify-center bg-red-500 text-white rounded-md font-bold text-xs hover:bg-red-600 transition-all gap-1.5">
                                     <Box size={14} />
                                     Remove
                                   </button>
                                 </div>
                               </div>
                             </div>
                           </div>
                         )}
                       </div>

                       {/* Right Column */}
                       <div className="lg:col-span-4 space-y-6">
                         <div className="bg-white p-6 rounded-lg border border-gray-100 shadow-md">
                           <h4 className="text-base font-bold text-[#344161] border-b border-gray-100 pb-3 mb-5">Fees & Limits</h4>
                           <div className="space-y-5">
                             <div className="space-y-2">
                               <label className="text-xs font-bold text-[#344161] uppercase tracking-wider">Minimum Amount</label>
                               <div className="flex">
                                 <input 
                                   className="flex-1 p-3 bg-white border border-gray-200 rounded-l-md outline-none focus:border-brand-blue transition-all text-sm font-medium" 
                                   value={selectedGateway.minLimit || ""} 
                                   onChange={(e) => setSelectedGateway({...selectedGateway, minLimit: parseFloat(e.target.value)})}
                                 />
                                 <span className="p-3 bg-gray-100 border border-l-0 border-gray-200 rounded-r-md text-sm font-bold text-gray-500 whitespace-nowrap">USD</span>
                               </div>
                             </div>
                             <div className="space-y-2">
                               <label className="text-xs font-bold text-[#344161] uppercase tracking-wider">Maximum Amount</label>
                               <div className="flex">
                                 <input 
                                   className="flex-1 p-3 bg-white border border-gray-200 rounded-l-md outline-none focus:border-brand-blue transition-all text-sm font-medium" 
                                   value={selectedGateway.maxLimit || ""} 
                                   onChange={(e) => setSelectedGateway({...selectedGateway, maxLimit: parseFloat(e.target.value)})}
                                 />
                                 <span className="p-3 bg-gray-100 border border-l-0 border-gray-200 rounded-r-md text-sm font-bold text-gray-500 whitespace-nowrap">USD</span>
                               </div>
                             </div>
                             <div className="space-y-2 pt-2">
                               <label className="text-xs font-bold text-[#344161] uppercase tracking-wider">Fixed Charge</label>
                               <div className="flex">
                                 <input 
                                   className="flex-1 p-3 bg-white border border-gray-200 rounded-l-md outline-none focus:border-brand-blue transition-all text-sm font-medium" 
                                   value={selectedGateway.charge || ""} 
                                   onChange={(e) => setSelectedGateway({...selectedGateway, charge: e.target.value})}
                                 />
                                 <span className="p-3 bg-gray-100 border border-l-0 border-gray-200 rounded-r-md text-sm font-bold text-gray-500 whitespace-nowrap">USD</span>
                               </div>
                             </div>
                             <div className="space-y-2">
                               <label className="text-xs font-bold text-[#344161] uppercase tracking-wider">Percent Charge</label>
                               <div className="flex">
                                 <input className="flex-1 p-3 bg-white border border-gray-200 rounded-l-md outline-none focus:border-brand-blue transition-all text-sm font-medium" defaultValue="3.50" />
                                 <span className="p-3 bg-gray-100 border border-l-0 border-gray-200 rounded-r-md text-sm font-bold text-gray-500 whitespace-nowrap">%</span>
                               </div>
                             </div>
                           </div>
                         </div>
                         
                         <button 
                           onClick={() => { setSaving(true); setTimeout(() => { setSaving(false); setSelectedGateway(null); }, 1000); }}
                           className="w-full flex items-center justify-center gap-2 bg-brand-blue text-white px-6 py-4 rounded-lg font-bold hover:shadow-lg transition-all shadow-md disabled:opacity-50"
                           disabled={saving}
                         >
                           <Save size={18} />
                           {saving ? 'Updating...' : 'Save Settings'}
                         </button>
                       </div>
                    </div>
                 </div>
               ) : (
                 <div className="space-y-8">
                   {/* Gateway Tabs */}
                   <div className="flex items-center gap-2 mb-8">
                     <button 
                       onClick={() => { setGatewayTab('automatic'); setSelectedGateway(null); }}
                       className={`px-6 py-2.5 rounded-md font-bold text-sm transition-all shadow-sm ${
                         gatewayTab === 'automatic' ? 'bg-brand-blue text-white' : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50'
                       }`}
                     >
                       Automatic Gateways
                     </button>
                     <button 
                       onClick={() => { setGatewayTab('manual'); setSelectedGateway(null); }}
                       className={`px-6 py-2.5 rounded-md font-bold text-sm transition-all shadow-sm ${
                         gatewayTab === 'manual' ? 'bg-brand-blue text-white' : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50'
                       }`}
                     >
                       Manual Gateways
                     </button>
                   </div>
                {gatewayTab === 'automatic' ? (
                  <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
                       <div>
                         <h3 className="text-2xl font-bold text-[#3d517d]">Automatic Gateways</h3>
                         <div className="flex items-center gap-2 text-xs font-medium text-gray-400 mt-1">
                           <span>Dashboard</span>
                           <span>/</span>
                           <span>Gateways</span>
                           <span>/</span>
                           <span className="text-brand-blue">Automatic</span>
                         </div>
                       </div>
                       <div className="flex w-full max-w-md shadow-sm">
                          <input
                             type="text"
                             placeholder="Search..."
                             className="flex-1 pl-4 pr-4 py-2.5 bg-white border border-gray-200 rounded-l-md outline-none focus:border-brand-blue transition-all text-sm font-medium"
                             value={gatewaySearch}
                             onChange={(e) => setGatewaySearch(e.target.value)}
                          />
                          <button className="bg-[#4634ff] px-5 flex items-center justify-center rounded-r-md hover:bg-opacity-90 transition-all">
                             <Search className="h-4 w-4 text-white" />
                          </button>
                       </div>
                    </div>

                    <div className="bg-white border border-gray-100 rounded-lg overflow-hidden shadow-sm">
                      <div className="divide-y divide-gray-100">
                        {configs.gateways
                        .filter(g => g.type === 'automatic')
                        .filter(g => g.name.toLowerCase().includes(gatewaySearch.toLowerCase()))
                        .map((gateway) => (
                          <div key={gateway.id} className="flex flex-col">
                            {/* Gateway Row */}
                            <div className="flex justify-between items-center px-4 sm:px-6 py-4 border-b border-gray-50">
                              <span className="text-sm font-bold text-[#344161]">Gateway</span>
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full border border-gray-100 flex items-center justify-center bg-white shadow-sm overflow-hidden p-1 shrink-0">
                                  <img src={gateway.image} alt={gateway.name} className="w-full h-full object-contain" />
                                </div>
                                <span className="text-sm font-medium text-[#7d91b8]">{gateway.name}</span>
                              </div>
                            </div>
                            {/* Supported Row */}
                            <div className="flex justify-between items-center px-4 sm:px-6 py-4 border-b border-gray-50">
                              <span className="text-sm font-bold text-[#344161]">Supported Currency</span>
                              <span className="text-sm font-medium text-[#7d91b8]">{gateway.supported}</span>
                            </div>
                            {/* Enabled Row */}
                            <div className="flex justify-between items-center px-4 sm:px-6 py-4 border-b border-gray-50">
                              <span className="text-sm font-bold text-[#344161]">Enabled Currency</span>
                              <span className="text-sm font-medium text-[#7d91b8]">1</span>
                            </div>
                            {/* Status Row */}
                            <div className="flex justify-between items-center px-4 sm:px-6 py-4 border-b border-gray-50">
                              <span className="text-sm font-bold text-[#344161]">Status</span>
                              <span className={`px-4 py-0.5 rounded-full text-xs font-medium border ${
                                gateway.enabled ? 'bg-[#e8fff3] text-[#28c76f] border-[#28c76f]' : 'bg-[#fff5f5] text-[#ea5455] border-[#ea5455]'
                              }`}>
                                {gateway.enabled ? 'Enabled' : 'Disabled'}
                              </span>
                            </div>
                            {/* Action Row */}
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center px-4 sm:px-6 py-4 gap-3 sm:gap-0">
                              <span className="text-sm font-bold text-[#344161]">Action</span>
                              <div className="flex gap-2 w-full sm:w-auto">
                                <button 
                                  onClick={() => setSelectedGateway(gateway)}
                                  className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 border border-[#4634ff] text-[#4634ff] rounded font-bold text-xs hover:bg-[#4634ff] hover:text-white transition-all shadow-sm group whitespace-nowrap"
                                >
                                  <Pencil size={13} className="group-hover:scale-110 transition-transform" />
                                  Edit
                                </button>
                                <button 
                                  onClick={() => toggleGateway(gateway.id)}
                                  className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 border rounded font-bold text-xs transition-all shadow-sm group whitespace-nowrap ${
                                    gateway.enabled 
                                      ? 'border-[#ea5455] text-[#ea5455] hover:bg-[#ea5455] hover:text-white' 
                                      : 'border-[#28c76f] text-[#28c76f] hover:bg-[#28c76f] hover:text-white'
                                  }`}
                                >
                                  <EyeOff size={13} className="group-hover:scale-110 transition-transform" />
                                  {gateway.enabled ? 'Disable' : 'Enable'}
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                 </div>
                ) : (
                 <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
                       <div>
                         <h3 className="text-2xl font-bold text-[#3d517d]">Manual Gateways</h3>
                         <div className="flex items-center gap-2 text-xs font-medium text-gray-400 mt-1">
                           <span>Dashboard</span>
                           <span>/</span>
                           <span>Gateways</span>
                           <span>/</span>
                           <span className="text-brand-blue">Manual</span>
                         </div>
                       </div>
                       <div className="flex w-full max-w-md shadow-sm">
                          <input
                             type="text"
                             placeholder="Search..."
                             className="flex-1 pl-4 pr-4 py-2.5 bg-white border border-gray-200 rounded-l-md outline-none focus:border-brand-blue transition-all text-sm font-medium"
                             value={gatewaySearch}
                             onChange={(e) => setGatewaySearch(e.target.value)}
                          />
                          <button className="bg-[#4634ff] px-5 flex items-center justify-center rounded-r-md hover:bg-opacity-90 transition-all">
                             <Search className="h-4 w-4 text-white" />
                          </button>
                       </div>
                    </div>

                    <div className="bg-white border border-gray-100 rounded-lg overflow-hidden shadow-sm">
                      <div className="divide-y divide-gray-100">
                        {configs.gateways
                        .filter(g => g.type === 'manual')
                        .filter(g => g.name.toLowerCase().includes(gatewaySearch.toLowerCase()))
                        .map((gateway) => (
                          <div key={gateway.id} className="flex flex-col">
                            {/* Gateway Row */}
                            <div className="flex justify-between items-center px-4 sm:px-6 py-4 border-b border-gray-50">
                              <span className="text-sm font-bold text-[#344161]">Gateway</span>
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full border border-gray-100 flex items-center justify-center bg-white shadow-sm overflow-hidden p-1 shrink-0">
                                  <img src={gateway.image} alt={gateway.name} className="w-full h-full object-contain" />
                                </div>
                                <span className="text-sm font-medium text-[#7d91b8]">{gateway.name}</span>
                              </div>
                            </div>
                            {/* Status Row */}
                            <div className="flex justify-between items-center px-4 sm:px-6 py-4 border-b border-gray-50">
                              <span className="text-sm font-bold text-[#344161]">Status</span>
                              <span className={`px-4 py-0.5 rounded-full text-xs font-medium border ${
                                gateway.enabled ? 'bg-[#e8fff3] text-[#28c76f] border-[#28c76f]' : 'bg-[#fff5f5] text-[#ea5455] border-[#ea5455]'
                              }`}>
                                {gateway.enabled ? 'Enabled' : 'Disabled'}
                              </span>
                            </div>
                            {/* Action Row */}
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center px-4 sm:px-6 py-4 gap-3 sm:gap-0">
                              <span className="text-sm font-bold text-[#344161]">Action</span>
                              <div className="flex gap-2 w-full sm:w-auto">
                                <button 
                                  onClick={() => setSelectedGateway(gateway)}
                                  className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 border border-[#4634ff] text-[#4634ff] rounded font-bold text-xs hover:bg-[#4634ff] hover:text-white transition-all shadow-sm group whitespace-nowrap"
                                >
                                  <Pencil size={13} className="group-hover:scale-110 transition-transform" />
                                  Edit
                                </button>
                                <button 
                                  onClick={() => toggleGateway(gateway.id)}
                                  className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 border rounded font-bold text-xs transition-all shadow-sm group whitespace-nowrap ${
                                    gateway.enabled 
                                      ? 'border-[#ea5455] text-[#ea5455] hover:bg-[#ea5455] hover:text-white' 
                                      : 'border-[#28c76f] text-[#28c76f] hover:bg-[#28c76f] hover:text-white'
                                  }`}
                                >
                                  <EyeOff size={13} className="group-hover:scale-110 transition-transform" />
                                  {gateway.enabled ? 'Disable' : 'Enable'}
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                 </div>
               )}
            </div>
          )}
          </div>
          ) : selectedSetting === 'withdraw-methods' ? (
            <div className="space-y-6">
                 <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
                    <div>
                      <h3 className="text-2xl font-bold text-[#3d517d]">Withdrawal Methods</h3>
                      <div className="flex items-center gap-2 text-xs font-medium text-gray-400 mt-1">
                        <span>Dashboard</span>
                        <span>/</span>
                        <span>Withdraw</span>
                        <span>/</span>
                        <span className="text-brand-blue">Methods</span>
                      </div>
                    </div>
                    <button className="flex items-center gap-2 px-6 py-2.5 bg-[#4634ff] text-white rounded font-bold text-sm hover:shadow-lg transition-all shadow-md">
                      <Puzzle size={16} />
                      Add New
                    </button>
                 </div>

                 <div className="bg-white border border-gray-100 rounded-lg overflow-hidden shadow-sm">
                   <div className="divide-y divide-gray-100">
                     {[
                       { id: 'bank', name: 'Bank Transfer', currency: 'USD', min: '100', max: '100000', charge: '1.5%', status: true },
                       { id: 'btc', name: 'Bitcoin', currency: 'BTC', min: '50', max: '10000', charge: '0%', status: true },
                       { id: 'eth', name: 'Ethereum', currency: 'ETH', min: '50', max: '10000', charge: '0%', status: false },
                     ].map((method) => (
                       <div key={method.id} className="flex flex-col">
                         {/* Method Row */}
                         <div className="flex justify-between items-center px-6 py-4 border-b border-gray-50">
                           <span className="text-sm font-bold text-[#344161]">Method</span>
                           <span className="text-sm font-medium text-[#7d91b8]">{method.name}</span>
                         </div>
                         {/* Currency Row */}
                         <div className="flex justify-between items-center px-6 py-4 border-b border-gray-50">
                           <span className="text-sm font-bold text-[#344161]">Currency</span>
                           <span className="text-sm font-medium text-[#7d91b8]">{method.currency}</span>
                         </div>
                         {/* Charge Row */}
                         <div className="flex justify-between items-center px-6 py-4 border-b border-gray-50">
                           <span className="text-sm font-bold text-[#344161]">Charge</span>
                           <span className="text-sm font-medium text-[#7d91b8]">{method.charge}</span>
                         </div>
                         {/* Limit Row */}
                         <div className="flex justify-between items-center px-6 py-4 border-b border-gray-50">
                           <span className="text-sm font-bold text-[#344161]">Withdraw Limit</span>
                           <span className="text-sm font-medium text-[#7d91b8] text-right">${method.min} - ${method.max}</span>
                         </div>
                         {/* Status Row */}
                         <div className="flex justify-between items-center px-6 py-4 border-b border-gray-50">
                           <span className="text-sm font-bold text-[#344161]">Status</span>
                           <span className={`px-4 py-0.5 rounded-full text-xs font-medium border ${
                             method.status ? 'bg-[#e8fff3] text-[#28c76f] border-[#28c76f]' : 'bg-[#fff5f5] text-[#ea5455] border-[#ea5455]'
                           }`}>
                             {method.status ? 'Enabled' : 'Disabled'}
                           </span>
                         </div>
                         {/* Action Row */}
                         <div className="flex justify-between items-center px-6 py-4">
                           <span className="text-sm font-bold text-[#344161]">Action</span>
                           <button className="flex items-center gap-1.5 px-4 py-1.5 border border-[#4634ff] text-[#4634ff] rounded font-bold text-xs hover:bg-[#4634ff] hover:text-white transition-all shadow-sm group">
                             <Pencil size={13} className="group-hover:scale-110 transition-transform" />
                             Edit
                           </button>
                         </div>
                       </div>
                     ))}
                   </div>
                 </div>
            </div>
          ) : (
            <div className="space-y-10">
              <div className="flex flex-col items-center justify-center py-20 text-gray-400 italic">
                {selectedItem && <selectedItem.icon size={64} className="mb-4 opacity-20" />}
                <p>Configuration for {selectedItem?.title || 'this section'} is coming soon.</p>
              </div>
              
              <div className="pt-6 border-t border-gray-100">
                <button className="w-full flex items-center justify-center gap-3 bg-brand-blue text-white px-8 py-4 rounded-xl font-bold hover:shadow-xl transition-all shadow-lg shadow-brand-blue/20">
                  <Save size={20} />
                  Save Changes
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
    );
  }

  return (
    <div className="pb-10 bg-[#f1f3f7] min-h-screen px-4 sm:px-8">
      <div className="max-w-7xl mx-auto pt-8">
        <div className="mb-0">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-[26px] font-bold text-[#344161] tracking-tight">System Settings</h2>
          {onBack && (
            <button 
              onClick={onBack}
              className="flex items-center gap-2 px-5 py-2.5 bg-white border border-brand-blue text-brand-blue rounded-md font-bold text-sm hover:bg-brand-blue hover:text-white transition-all shadow-sm group"
            >
              <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
              Back to Dashboard
            </button>
          )}
        </div>
        
        {/* Search Bar */}
        <div className="bg-white p-12 rounded-[10px] shadow-sm mb-10">
          <div className="relative group w-full max-w-7xl">
            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
              <Search className="h-6 w-6 text-gray-400 group-focus-within:text-brand-blue transition-colors" />
            </div>
            <input
              type="text"
              placeholder="Search..."
              className="w-full pl-14 pr-6 py-4 bg-white border border-gray-200 rounded-lg outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue/10 transition-all text-gray-600 font-medium text-lg placeholder:text-gray-300"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Settings Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSettings.map((item) => (
            <motion.div 
              key={item.id}
              whileHover={{ y: -5 }}
              onClick={() => setSelectedSetting(item.id)}
              className={`bg-white rounded-[10px] p-8 shadow-sm hover:shadow-xl transition-all cursor-pointer relative overflow-hidden group flex items-start gap-6 min-h-[170px] ${
                item.id === 'general' || item.id === 'sitemap' ? 'bg-[#e9eaff]' : ''
              }`}
            >
              {/* Decorative background icon */}
              <div className="absolute -right-4 -bottom-4 text-gray-100 group-hover:text-brand-blue/5 transition-colors pointer-events-none">
                <item.icon size={120} strokeWidth={1} />
              </div>

              <div className="w-20 h-20 bg-[#4c5de9] rounded-lg flex items-center justify-center text-white shrink-0 shadow-lg shadow-brand-blue/20 group-hover:scale-110 transition-transform duration-300 relative z-10">
                <item.icon size={36} strokeWidth={2} />
              </div>

              <div className="relative z-10 flex-1">
                <h3 className="text-[22px] font-bold text-[#344161] tracking-tight group-hover:text-brand-blue transition-colors mb-2">
                  {item.title}
                </h3>
                <p className="text-[14px] text-[#8d99ae] leading-relaxed font-normal">
                  {item.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  </div>
  );
}
