#!/usr/bin/env python3
"""Regenerate the dependency-free Xcode project; Python 3.8+."""
from pathlib import Path
import hashlib
import json
from xml.etree.ElementTree import Element, SubElement, ElementTree

ROOT=Path(__file__).resolve().parents[1]
out=ROOT/'Lexirill.xcodeproj'
out.mkdir(exist_ok=True)
objs={}
def uid(key): return hashlib.sha1(('Lexirill:'+key).encode()).hexdigest()[:24].upper()
def ref(name): return uid(name)
def put(key, isa, **kw):
    k=ref(key)
    assert k not in objs
    objs[k]={'isa':isa,**kw}
    return k

# PBX values: all strings are quoted for safe OpenStep syntax.
def encode(value,indent=0):
    if isinstance(value,dict):
        return '{\n'+''.join('\t'*(indent+1)+json.dumps(k)+' = '+encode(v,indent+1)+';\n' for k,v in value.items())+'\t'*indent+'}'
    if isinstance(value,list):
        return '(\n'+''.join('\t'*(indent+1)+encode(v,indent+1)+',\n' for v in value)+'\t'*indent+')'
    if isinstance(value,int): return str(value)
    return json.dumps(str(value),ensure_ascii=False)

groups={}
file_ids={}
files_by_group={}
for folder in ['Lexirill','Shared','LexirillWidget','Tests','Tools']:
    children=[]
    files=[]
    for p in sorted((ROOT/folder).iterdir(),key=lambda p:p.name.lower()):
        if p.is_dir() and p.suffix!='.xcassets': continue
        if p.name.startswith('.'): continue
        known={'.swift':'sourcecode.swift','.plist':'text.plist.xml','.entitlements':'text.plist.entitlements','.xcassets':'folder.assetcatalog','.sh':'text.script.sh','.py':'text.script.python','.md':'net.daringfireball.markdown','.json':'text.json','.xcprivacy':'text.xml'}
        ftype=known.get(p.suffix)
        if not ftype: continue
        rel=folder+'/'+p.name
        file_ids[rel]=put('file:'+rel,'PBXFileReference',lastKnownFileType=ftype,path=p.name,sourceTree='<group>')
        children.append(file_ids[rel])
        files.append(rel)
    if folder=='Lexirill':
        rel='Lexirill/web'
        file_ids[rel]=put('web','PBXFileReference',lastKnownFileType='folder',path='../../web',sourceTree='<group>')
        children.append(file_ids[rel]);files.append(rel)
    files_by_group[folder]=files
    groups[folder]=put('group:'+folder,'PBXGroup',children=children,path=folder,sourceTree='<group>')

app_product=put('product:app','PBXFileReference',explicitFileType='wrapper.application',includeInIndex=0,path='Lexirill.app',sourceTree='BUILT_PRODUCTS_DIR')
widget_product=put('product:widget','PBXFileReference',explicitFileType='wrapper.app-extension',includeInIndex=0,path='LexirillWidget.appex',sourceTree='BUILT_PRODUCTS_DIR')
products=put('products','PBXGroup',children=[app_product,widget_product],name='Products',sourceTree='<group>')
readme=put('README','PBXFileReference',lastKnownFileType='net.daringfireball.markdown',path='README.md',sourceTree='<group>')
main_group=put('main','PBXGroup',children=list(groups.values())+[readme,products],sourceTree='<group>')

project_settings={
    'ALWAYS_SEARCH_USER_PATHS':'NO','CLANG_ENABLE_MODULES':'YES','CLANG_ENABLE_OBJC_ARC':'YES',
    'CLANG_WARN_QUOTED_INCLUDE_IN_FRAMEWORK_HEADER':'YES','COPY_PHASE_STRIP':'NO',
    'IPHONEOS_DEPLOYMENT_TARGET':'18.0','SDKROOT':'iphoneos','SUPPORTED_PLATFORMS':'iphoneos iphonesimulator',
    'SWIFT_VERSION':'5.0','TARGETED_DEVICE_FAMILY':'1',
    'VOCABLOOP_APP_GROUP':'group.com.atillapoyraz.vocabloop',
    'SWIFT_EMIT_LOC_STRINGS':'YES','ENABLE_USER_SCRIPT_SANDBOXING':'YES',
}
configlists={}
for target in ['project','app','widget']:
    configs=[]
    for mode in ('Debug','Release'):
        if target=='project':
            settings={**project_settings}
            if mode=='Debug':
                settings.update({'DEBUG_INFORMATION_FORMAT':'dwarf','ENABLE_TESTABILITY':'YES','SWIFT_OPTIMIZATION_LEVEL':'-Onone','SWIFT_ACTIVE_COMPILATION_CONDITIONS':'DEBUG $(inherited)','ONLY_ACTIVE_ARCH':'YES'})
            else:
                settings.update({'DEBUG_INFORMATION_FORMAT':'dwarf-with-dsym','SWIFT_COMPILATION_MODE':'wholemodule','SWIFT_OPTIMIZATION_LEVEL':'-O','VALIDATE_PRODUCT':'YES'})
        else:
            app=target=='app'
            folder='Lexirill' if app else 'LexirillWidget'
            settings={
                'CODE_SIGN_STYLE':'Automatic','DEVELOPMENT_TEAM':'','CODE_SIGN_ENTITLEMENTS':folder+'/'+folder+'.entitlements',
                'INFOPLIST_FILE':folder+'/Info.plist','GENERATE_INFOPLIST_FILE':'NO',
                'PRODUCT_BUNDLE_IDENTIFIER':'com.atillapoyraz.vocabloop' if app else 'com.atillapoyraz.vocabloop.widget',
                'PRODUCT_NAME':'$(TARGET_NAME)','CURRENT_PROJECT_VERSION':'7','MARKETING_VERSION':'1.5.1',
                'LD_RUNPATH_SEARCH_PATHS':['$(inherited)','@executable_path/Frameworks'] + ([] if app else ['@executable_path/../../Frameworks']),
                'APPLICATION_EXTENSION_API_ONLY':'NO' if app else 'YES',
                'SKIP_INSTALL':'NO' if app else 'YES',
                'SWIFT_VERSION':'5.0',
                'ENABLE_PREVIEWS':'YES'
            }
            if app:
                settings.update({'ASSETCATALOG_COMPILER_APPICON_NAME':'AppIcon','ASSETCATALOG_COMPILER_GLOBAL_ACCENT_COLOR_NAME':'AccentColor'})
        configs.append(put(f'config:{target}:{mode}','XCBuildConfiguration',buildSettings=settings,name=mode))
    configlists[target]=put('configlist:'+target,'XCConfigurationList',buildConfigurations=configs,defaultConfigurationIsVisible=0,defaultConfigurationName='Release')

target_ids=[]
for target in ['app','widget']:
    app=target=='app'
    folder='Lexirill' if app else 'LexirillWidget'
    paths=[x for x in files_by_group[folder]+files_by_group['Shared'] if x.endswith('.swift')]
    sourcebuild=[put(f'build:{target}:{p}','PBXBuildFile',fileRef=file_ids[p]) for p in paths]
    src=put('phase:'+target+':src','PBXSourcesBuildPhase',buildActionMask=2147483647,files=sourcebuild,runOnlyForDeploymentPostprocessing=0)
    frameworks=put('phase:'+target+':frameworks','PBXFrameworksBuildPhase',buildActionMask=2147483647,files=[],runOnlyForDeploymentPostprocessing=0)
    resources=[put(f'resource:{target}:{p}','PBXBuildFile',fileRef=file_ids[p]) for p in files_by_group[folder]+files_by_group['Shared'] if p.endswith(('.xcassets','.json','.xcprivacy','.strings','/web'))]
    res=put('phase:'+target+':resources','PBXResourcesBuildPhase',buildActionMask=2147483647,files=resources,runOnlyForDeploymentPostprocessing=0)
    phases=[src,frameworks,res]
    dependencies=[]
    if app:
        embedded=put('embed:widget','PBXBuildFile',fileRef=widget_product,settings={'ATTRIBUTES':['RemoveHeadersOnCopy','CodeSignOnCopy']})
        copy=put('phase:app:embed','PBXCopyFilesBuildPhase',buildActionMask=2147483647,dstPath='',dstSubfolderSpec=13,files=[embedded],name='Embed Foundation Extensions',runOnlyForDeploymentPostprocessing=0)
        phases.append(copy)
        proxy=put('proxy:widget','PBXContainerItemProxy',containerPortal=ref('project'),proxyType=1,remoteGlobalIDString=ref('target:widget'),remoteInfo='LexirillWidget')
        dependencies.append(put('dependency:widget','PBXTargetDependency',target=ref('target:widget'),targetProxy=proxy))
    target_ids.append(put('target:'+target,'PBXNativeTarget',
                         buildConfigurationList=configlists[target],buildPhases=phases,buildRules=[],dependencies=dependencies,
                         name=folder,productName=folder,productReference=app_product if app else widget_product,
                         productType='com.apple.product-type.application' if app else 'com.apple.product-type.app-extension'))

project=put('project','PBXProject',
            attributes={'BuildIndependentTargetsInParallel':'YES','LastSwiftUpdateCheck':'1600','LastUpgradeCheck':'1600',
                        'TargetAttributes':{x:{'CreatedOnToolsVersion':'16.0','ProvisioningStyle':'Automatic',
                                                'SystemCapabilities':{'com.apple.ApplicationGroups.iOS':{'enabled':1}}} for x in target_ids}},
            buildConfigurationList=configlists['project'],compatibilityVersion='Xcode 14.0',
            developmentRegion='en',hasScannedForEncodings=0,knownRegions=['en','Base'],
            mainGroup=main_group,productRefGroup=products,projectDirPath='',projectRoot='',targets=target_ids)
pbx={'archiveVersion':1,'classes':{},'objectVersion':56,'objects':objs,'rootObject':project}
(out/'project.pbxproj').write_text('// !$*UTF8*$!\n'+encode(pbx)+'\n')

# The app scheme builds both targets and can be launched on the simulator/device.
scheme=Element('Scheme',LastUpgradeVersion='1600',version='1.7')
build=SubElement(scheme,'BuildAction',parallelizeBuildables='YES',buildImplicitDependencies='YES')
entries=SubElement(build,'BuildActionEntries')
app=SubElement(entries,'BuildActionEntry',buildForTesting='YES',buildForRunning='YES',buildForProfiling='YES',buildForArchiving='YES',buildForAnalyzing='YES')
def buildable(parent):
    SubElement(parent,'BuildableReference',BuildableIdentifier='primary',BlueprintIdentifier=ref('target:app'),
               BuildableName='Lexirill.app',BlueprintName='Lexirill',ReferencedContainer='container:Lexirill.xcodeproj')
buildable(app)
SubElement(scheme,'TestAction',buildConfiguration='Debug',selectedDebuggerIdentifier='Xcode.DebuggerFoundation.Debugger.LLDB',selectedLauncherIdentifier='Xcode.DebuggerFoundation.Launcher.LLDB',shouldUseLaunchSchemeArgsEnv='YES')
launch=SubElement(scheme,'LaunchAction',buildConfiguration='Debug',selectedDebuggerIdentifier='Xcode.DebuggerFoundation.Debugger.LLDB',selectedLauncherIdentifier='Xcode.DebuggerFoundation.Launcher.LLDB',launchStyle='0',useCustomWorkingDirectory='NO',ignoresPersistentStateOnLaunch='NO',debugDocumentVersioning='YES',enableGPUValidationMode='1',allowLocationSimulation='YES')
buildable(SubElement(launch,'BuildableProductRunnable',runnableDebuggingMode='0'))
profile=SubElement(scheme,'ProfileAction',buildConfiguration='Release',shouldUseLaunchSchemeArgsEnv='YES',useCustomWorkingDirectory='NO',debugDocumentVersioning='YES')
buildable(SubElement(profile,'BuildableProductRunnable',runnableDebuggingMode='0'))
SubElement(scheme,'AnalyzeAction',buildConfiguration='Debug')
SubElement(scheme,'ArchiveAction',buildConfiguration='Release',revealArchiveInOrganizer='YES')
scheme_dir=out/'xcshareddata'/'xcschemes';scheme_dir.mkdir(parents=True,exist_ok=True)
ElementTree(scheme).write(scheme_dir/'Lexirill.xcscheme',encoding='utf-8',xml_declaration=True)
print(f"Generated {out/'project.pbxproj'} ({len(objs)} objects)")
